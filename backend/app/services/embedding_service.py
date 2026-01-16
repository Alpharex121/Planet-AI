from typing import List
import os

from app.config import settings


class EmbeddingService:
    def __init__(self):
        self.provider = settings.default_embedding_provider
        self._openai_client = None
        self._genai = None
    
    @property
    def openai_client(self):
        if self._openai_client is None:
            from openai import OpenAI
            self._openai_client = OpenAI(api_key=settings.openai_api_key)
        return self._openai_client
    
    @property
    def genai(self):
        if self._genai is None:
            import google.generativeai as genai
            genai.configure(api_key=settings.google_api_key)
            self._genai = genai
        return self._genai
    
    def embed_texts(self, texts: List[str], provider: str = None) -> List[List[float]]:
        """Generate embeddings for a list of texts"""
        provider = provider or self.provider
        
        if provider == "openai":
            return self._embed_openai(texts)
        elif provider == "gemini":
            return self._embed_gemini(texts)
        else:
            raise ValueError(f"Unknown embedding provider: {provider}")
    
    def embed_text(self, text: str, provider: str = None) -> List[float]:
        """Generate embedding for a single text"""
        embeddings = self.embed_texts([text], provider)
        return embeddings[0]
    
    def _embed_openai(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings using OpenAI"""
        response = self.openai_client.embeddings.create(
            model="text-embedding-3-small",
            input=texts
        )
        return [item.embedding for item in response.data]
    
    def _embed_gemini(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings using Google Gemini"""
        embeddings = []
        for text in texts:
            result = self.genai.embed_content(
                model="models/embedding-001",
                content=text,
                task_type="retrieval_document"
            )
            embeddings.append(result['embedding'])
        return embeddings
