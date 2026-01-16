from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
import os
import uuid

from app.database import get_db
from app.models.document import Document, DocumentStatus
from app.schemas.document import DocumentResponse, DocumentUploadResponse
from app.services.document_processor import DocumentProcessor
from app.config import settings

router = APIRouter()
document_processor = DocumentProcessor()


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    knowledge_base_id: str = Form(default="default"),
    db: Session = Depends(get_db)
):
    """Upload a document for processing"""
    
    # Validate file type
    allowed_types = [".pdf", ".txt", ".md", ".doc", ".docx"]
    file_ext = os.path.splitext(file.filename)[1].lower()
    
    if file_ext not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"File type not allowed. Allowed types: {', '.join(allowed_types)}"
        )
    
    # Read file content
    content = await file.read()
    file_size = len(content)
    
    if file_size > settings.max_upload_size:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {settings.max_upload_size / 1024 / 1024}MB"
        )
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    file_path = os.path.join(settings.upload_dir, f"{file_id}{file_ext}")
    
    # Save file
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Create document record
    document = Document(
        id=file_id,
        name=file.filename,
        file_path=file_path,
        file_size=file_size,
        mime_type=file.content_type,
        status=DocumentStatus.PROCESSING,
        knowledge_base_id=knowledge_base_id
    )
    
    db.add(document)
    db.commit()
    db.refresh(document)
    
    # Process document in background
    background_tasks.add_task(
        document_processor.process_document,
        document.id,
        file_path,
        knowledge_base_id
    )
    
    return DocumentUploadResponse(
        id=document.id,
        name=document.name,
        size=document.file_size,
        status=document.status.value,
        chunks=0,
        message="Document uploaded and processing started"
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: str, db: Session = Depends(get_db)):
    """Get document by ID"""
    document = db.query(Document).filter(Document.id == document_id).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return DocumentResponse(**document.to_dict())


@router.get("/", response_model=list[DocumentResponse])
async def list_documents(
    knowledge_base_id: str = "default",
    db: Session = Depends(get_db)
):
    """List all documents in a knowledge base"""
    documents = db.query(Document).filter(
        Document.knowledge_base_id == knowledge_base_id
    ).all()
    
    return [DocumentResponse(**doc.to_dict()) for doc in documents]


@router.delete("/{document_id}")
async def delete_document(document_id: str, db: Session = Depends(get_db)):
    """Delete a document"""
    document = db.query(Document).filter(Document.id == document_id).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete file
    if os.path.exists(document.file_path):
        os.remove(document.file_path)
    
    # Delete from vector store
    document_processor.delete_document_vectors(document_id)
    
    # Delete from database
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}
