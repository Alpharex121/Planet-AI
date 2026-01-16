from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # Application
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "change-me-in-production"
    
    # Database
    database_url: str = "postgresql://postgres:postgres@localhost:5432/workflow_builder"
    
    # ChromaDB
    chroma_persist_directory: str = "./chroma_data"
    
    # OpenAI
    openai_api_key: Optional[str] = None
    
    # Google
    google_api_key: Optional[str] = None
    
    # Web Search
    serpapi_api_key: Optional[str] = None
    brave_api_key: Optional[str] = None
    
    # Defaults
    default_llm_provider: str = "openai"
    default_embedding_provider: str = "openai"
    
    # Upload
    upload_dir: str = "./uploads"
    max_upload_size: int = 50 * 1024 * 1024  # 50MB
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()

# Create directories
os.makedirs(settings.upload_dir, exist_ok=True)
os.makedirs(settings.chroma_persist_directory, exist_ok=True)
