import fitz  # PyMuPDF
import os
from typing import List, Dict

from app.database import SessionLocal
from app.models.document import Document, DocumentStatus
from app.services.embedding_service import EmbeddingService
from app.services.vector_store import VectorStoreService


class DocumentProcessor:
    def __init__(self):
        self.embedding_service = EmbeddingService()
        self.vector_store = VectorStoreService()
        self.chunk_size = 500
        self.chunk_overlap = 50
    
    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file using PyMuPDF"""
        text = ""
        with fitz.open(file_path) as doc:
            for page in doc:
                text += page.get_text()
        return text
    
    def extract_text_from_txt(self, file_path: str) -> str:
        """Extract text from TXT/MD file"""
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()
    
    def extract_text(self, file_path: str) -> str:
        """Extract text based on file type"""
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == ".pdf":
            return self.extract_text_from_pdf(file_path)
        elif ext in [".txt", ".md"]:
            return self.extract_text_from_txt(file_path)
        else:
            # Try to read as text
            try:
                return self.extract_text_from_txt(file_path)
            except:
                raise ValueError(f"Unsupported file type: {ext}")
    
    def chunk_text(self, text: str) -> List[str]:
        """Split text into chunks with overlap"""
        chunks = []
        start = 0
        text_length = len(text)
        
        while start < text_length:
            end = start + self.chunk_size
            
            # Try to break at sentence boundary
            if end < text_length:
                # Look for sentence ending
                for sep in [".", "!", "?", "\n"]:
                    last_sep = text.rfind(sep, start, end)
                    if last_sep > start:
                        end = last_sep + 1
                        break
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            start = end - self.chunk_overlap
        
        return chunks
    
    def process_document(self, document_id: str, file_path: str, knowledge_base_id: str):
        """Process a document: extract text, chunk, embed, and store"""
        db = SessionLocal()
        
        try:
            # Get document
            document = db.query(Document).filter(Document.id == document_id).first()
            if not document:
                return
            
            # Extract text
            text = self.extract_text(file_path)
            
            if not text.strip():
                document.status = DocumentStatus.ERROR
                document.error_message = "No text content found in document"
                db.commit()
                return
            
            # Chunk text
            chunks = self.chunk_text(text)
            
            if not chunks:
                document.status = DocumentStatus.ERROR
                document.error_message = "Failed to create text chunks"
                db.commit()
                return
            
            # Generate embeddings
            embeddings = self.embedding_service.embed_texts(chunks)
            
            # Store in vector database
            self.vector_store.add_documents(
                texts=chunks,
                embeddings=embeddings,
                metadatas=[
                    {
                        "document_id": document_id,
                        "document_name": document.name,
                        "chunk_index": i
                    }
                    for i in range(len(chunks))
                ],
                knowledge_base_id=knowledge_base_id
            )
            
            # Update document status
            document.status = DocumentStatus.PROCESSED
            document.chunk_count = len(chunks)
            db.commit()
            
        except Exception as e:
            document = db.query(Document).filter(Document.id == document_id).first()
            if document:
                document.status = DocumentStatus.ERROR
                document.error_message = str(e)
                db.commit()
        finally:
            db.close()
    
    def delete_document_vectors(self, document_id: str):
        """Delete all vectors for a document"""
        self.vector_store.delete_by_document_id(document_id)
