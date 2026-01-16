from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class ChatSource(BaseModel):
    name: str
    type: str  # "document" or "web"
    url: Optional[str] = None


class ChatQueryRequest(BaseModel):
    query: str
    workflow_id: Optional[str] = None
    session_id: Optional[str] = None
    workflow: Optional[Dict[str, Any]] = None


class ChatQueryResponse(BaseModel):
    content: str
    sources: List[ChatSource] = []
    session_id: Optional[str] = None
