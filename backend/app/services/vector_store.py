from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings

from app.config import settings
from app.services.embedding_service import EmbeddingService


class VectorStoreService:
    def __init__(self):
        self.client = chromadb.PersistentClient(
            path=settings.chroma_persist_directory,
            settings=Settings(anonymized_telemetry=False)
        )
        self.embedding_service = EmbeddingService()
    
    def _get_collection(self, knowledge_base_id: str):
        """Get or create a collection for a knowledge base"""
        collection_name = f"kb_{knowledge_base_id}".replace("-", "_")
        return self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"}
        )
    
    def add_documents(
        self,
        texts: List[str],
        embeddings: List[List[float]],
        metadatas: List[Dict[str, Any]],
        knowledge_base_id: str
    ):
        """Add documents to the vector store"""
        collection = self._get_collection(knowledge_base_id)
        
        ids = [f"{metadatas[i]['document_id']}_{i}" for i in range(len(texts))]
        
        collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas
        )
    
    def search(
        self,
        query: str,
        knowledge_base_id: str,
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        """Search for similar documents"""
        collection = self._get_collection(knowledge_base_id)
        
        # Generate query embedding
        query_embedding = self.embedding_service.embed_text(query)
        
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            include=["documents", "metadatas", "distances"]
        )
        
        search_results = []
        if results["documents"] and results["documents"][0]:
            for i, doc in enumerate(results["documents"][0]):
                metadata = results["metadatas"][0][i] if results["metadatas"] else {}
                distance = results["distances"][0][i] if results["distances"] else 0
                
                search_results.append({
                    "content": doc,
                    "score": 1 - distance,  # Convert distance to similarity score
                    "document_id": metadata.get("document_id"),
                    "document_name": metadata.get("document_name")
                })
        
        return search_results
    
    def delete_by_document_id(self, document_id: str, knowledge_base_id: str = "default"):
        """Delete all vectors for a specific document"""
        collection = self._get_collection(knowledge_base_id)
        
        # Get all IDs for this document
        results = collection.get(
            where={"document_id": document_id}
        )
        
        if results["ids"]:
            collection.delete(ids=results["ids"])
    
    def delete_collection(self, knowledge_base_id: str):
        """Delete an entire collection"""
        collection_name = f"kb_{knowledge_base_id}".replace("-", "_")
        try:
            self.client.delete_collection(name=collection_name)
        except:
            pass  # Collection doesn't exist
