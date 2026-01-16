from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DocumentCreate(BaseModel):
    name: str
    knowledge_base_id: str = "default"


class DocumentResponse(BaseModel):
    id: str
    name: str
    size: int
    status: str
    chunks: int
    knowledge_base_id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DocumentUploadResponse(BaseModel):
    id: str
    name: str
    size: int
    status: str
    chunks: int
    message: str
