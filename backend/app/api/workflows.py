from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.workflow import Workflow
from app.schemas.workflow import (
    WorkflowCreate,
    WorkflowUpdate,
    WorkflowResponse,
    WorkflowValidateRequest,
    WorkflowValidateResponse,
    WorkflowExecuteRequest,
    WorkflowExecuteResponse
)
from app.services.workflow_validator import WorkflowValidator
from app.services.workflow_executor import WorkflowExecutor

router = APIRouter()
workflow_validator = WorkflowValidator()
workflow_executor = WorkflowExecutor()


@router.post("/", response_model=WorkflowResponse)
async def create_workflow(
    workflow_data: WorkflowCreate,
    db: Session = Depends(get_db)
):
    """Create a new workflow"""
    workflow = Workflow(
        name=workflow_data.name,
        nodes=[node.model_dump() for node in workflow_data.nodes],
        edges=[edge.model_dump() for edge in workflow_data.edges]
    )
    
    db.add(workflow)
    db.commit()
    db.refresh(workflow)
    
    return WorkflowResponse(**workflow.to_dict())


@router.get("/", response_model=List[WorkflowResponse])
async def list_workflows(db: Session = Depends(get_db)):
    """List all workflows"""
    workflows = db.query(Workflow).all()
    return [WorkflowResponse(**wf.to_dict()) for wf in workflows]


@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(workflow_id: str, db: Session = Depends(get_db)):
    """Get workflow by ID"""
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    return WorkflowResponse(**workflow.to_dict())


@router.put("/{workflow_id}", response_model=WorkflowResponse)
async def update_workflow(
    workflow_id: str,
    workflow_data: WorkflowUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing workflow"""
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    if workflow_data.name is not None:
        workflow.name = workflow_data.name
    if workflow_data.nodes is not None:
        workflow.nodes = [node.model_dump() for node in workflow_data.nodes]
    if workflow_data.edges is not None:
        workflow.edges = [edge.model_dump() for edge in workflow_data.edges]
    
    db.commit()
    db.refresh(workflow)
    
    return WorkflowResponse(**workflow.to_dict())


@router.delete("/{workflow_id}")
async def delete_workflow(workflow_id: str, db: Session = Depends(get_db)):
    """Delete a workflow"""
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    db.delete(workflow)
    db.commit()
    
    return {"message": "Workflow deleted successfully"}


@router.post("/validate", response_model=WorkflowValidateResponse)
async def validate_workflow(request: WorkflowValidateRequest):
    """Validate a workflow structure"""
    result = workflow_validator.validate(
        nodes=[node.model_dump() for node in request.nodes],
        edges=[edge.model_dump() for edge in request.edges]
    )
    return WorkflowValidateResponse(**result)


@router.post("/execute", response_model=WorkflowExecuteResponse)
async def execute_workflow(request: WorkflowExecuteRequest):
    """Execute a workflow with a query"""
    try:
        result = await workflow_executor.execute(
            query=request.query,
            workflow=request.workflow
        )
        return WorkflowExecuteResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
