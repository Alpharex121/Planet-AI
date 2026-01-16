from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.chat import ChatSession, ChatMessage, MessageRole
from app.models.workflow import Workflow
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.services.workflow_executor import WorkflowExecutor

router = APIRouter()
workflow_executor = WorkflowExecutor()


@router.post("/query", response_model=ChatQueryResponse)
async def chat_query(
    request: ChatQueryRequest,
    db: Session = Depends(get_db)
):
    """Process a chat query through a workflow"""
    
    # Get or create session
    session = None
    if request.session_id:
        session = db.query(ChatSession).filter(ChatSession.id == request.session_id).first()
    
    if not session:
        session = ChatSession(workflow_id=request.workflow_id)
        db.add(session)
        db.commit()
        db.refresh(session)
    
    # Get workflow
    workflow_data = request.workflow
    if not workflow_data and request.workflow_id:
        workflow = db.query(Workflow).filter(Workflow.id == request.workflow_id).first()
        if not workflow:
            raise HTTPException(status_code=404, detail="Workflow not found")
        workflow_data = {
            "nodes": workflow.nodes,
            "edges": workflow.edges
        }
    
    if not workflow_data:
        raise HTTPException(status_code=400, detail="No workflow provided")
    
    # Save user message
    user_message = ChatMessage(
        session_id=session.id,
        role=MessageRole.USER,
        content=request.query
    )
    db.add(user_message)
    db.commit()
    
    # Execute workflow
    try:
        result = await workflow_executor.execute(
            query=request.query,
            workflow=workflow_data
        )
        
        # Save assistant message
        assistant_message = ChatMessage(
            session_id=session.id,
            role=MessageRole.ASSISTANT,
            content=result["content"],
            sources=str(result.get("sources", []))
        )
        db.add(assistant_message)
        db.commit()
        
        return ChatQueryResponse(
            content=result["content"],
            sources=result.get("sources", []),
            session_id=session.id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sessions/{session_id}/messages")
async def get_session_messages(session_id: str, db: Session = Depends(get_db)):
    """Get all messages in a chat session"""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at).all()
    
    return [
        {
            "id": msg.id,
            "role": msg.role.value,
            "content": msg.content,
            "created_at": msg.created_at.isoformat()
        }
        for msg in messages
    ]


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, db: Session = Depends(get_db)):
    """Delete a chat session and all its messages"""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    db.delete(session)
    db.commit()
    
    return {"message": "Session deleted successfully"}
