from fastapi import APIRouter, HTTPException

from app.schemas.vector import VectorSearchRequest, VectorSearchResponse, VectorSearchResult
from app.services.vector_store import VectorStoreService

router = APIRouter()
vector_store = VectorStoreService()


@router.post("/search", response_model=VectorSearchResponse)
async def search_vectors(request: VectorSearchRequest):
    """Search for similar vectors in the knowledge base"""
    try:
        results = vector_store.search(
            query=request.query,
            knowledge_base_id=request.knowledge_base_id,
            top_k=request.top_k
        )
        
        return VectorSearchResponse(
            results=[
                VectorSearchResult(
                    content=r["content"],
                    score=r["score"],
                    document_id=r.get("document_id"),
                    document_name=r.get("document_name")
                )
                for r in results
            ]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/knowledge-base/{knowledge_base_id}")
async def delete_knowledge_base(knowledge_base_id: str):
    """Delete all vectors in a knowledge base"""
    try:
        vector_store.delete_collection(knowledge_base_id)
        return {"message": f"Knowledge base '{knowledge_base_id}' deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
