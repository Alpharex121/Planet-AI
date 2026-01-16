from pydantic import BaseModel
from typing import List, Optional


class VectorSearchRequest(BaseModel):
    query: str
    knowledge_base_id: str = "default"
    top_k: int = 5


class VectorSearchResult(BaseModel):
    content: str
    score: float
    document_id: Optional[str] = None
    document_name: Optional[str] = None


class VectorSearchResponse(BaseModel):
    results: List[VectorSearchResult]
