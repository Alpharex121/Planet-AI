# AI Workflow Builder - Backend

FastAPI backend for the No-Code AI Workflow Builder.

## 
nbd Features

- **Document Processing** - Upload PDFs, extract text with PyMuPDF, chunk and embed
- **Vector Storage** - ChromaDB for semantic search
- **LLM Integration** - OpenAI GPT and Google Gemini support
- **Web Search** - SerpAPI and Brave Search integration
- **Workflow Execution** - Graph-based workflow orchestration
- **PostgreSQL** - Persistent storage for workflows and chat history

## 
nbd Quick Start

### Prerequisites

- Python 3.11+
- PostgreSQL (or use Docker)
- API keys for LLM provider (OpenAI or Google)

### Option 1: Local Development

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env with your API keys

# 4. Start PostgreSQL (if not running)
# Using Docker:
docker run -d --name postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=workflow_builder \
  -p 5432:5432 \
  postgres:15-alpine

# 5. Run the server
uvicorn app.main:app --reload --port 8000
```

### Option 2: Docker Compose

```bash
# 1. Configure environment
cp .env.example .env
# Edit .env with your API keys

# 2. Start all services
docker-compose up -d
```

## 
nbd API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 
nbd API Endpoints

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/health/db` | Database health check |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload a document |
| GET | `/api/documents/` | List documents |
| GET | `/api/documents/{id}` | Get document by ID |
| DELETE | `/api/documents/{id}` | Delete document |

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/workflows/` | Create workflow |
| GET | `/api/workflows/` | List workflows |
| GET | `/api/workflows/{id}` | Get workflow |
| PUT | `/api/workflows/{id}` | Update workflow |
| DELETE | `/api/workflows/{id}` | Delete workflow |
| POST | `/api/workflows/validate` | Validate workflow |
| POST | `/api/workflows/execute` | Execute workflow |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/query` | Send chat query |
| GET | `/api/chat/sessions/{id}/messages` | Get session messages |
| DELETE | `/api/chat/sessions/{id}` | Delete session |

### Vector
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/vector/search` | Search vectors |
| DELETE | `/api/vector/knowledge-base/{id}` | Delete knowledge base |

## 
nbd Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/workflow_builder` |
| `CHROMA_PERSIST_DIRECTORY` | ChromaDB storage path | `./chroma_data` |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `GOOGLE_API_KEY` | Google Gemini API key | - |
| `SERPAPI_API_KEY` | SerpAPI key for web search | - |
| `BRAVE_API_KEY` | Brave Search API key | - |
| `DEFAULT_LLM_PROVIDER` | Default LLM provider | `openai` |
| `DEFAULT_EMBEDDING_PROVIDER` | Default embedding provider | `openai` |

## 
nbd Project Structure

```
app/

nbd
nbd __init__.py

nbd main.py              # FastAPI app entry

nbd config.py            # Configuration

nbd database.py          # Database setup

nbd

nbd models/             # SQLAlchemy models

nbd    
nbd document.py

nbd    
nbd workflow.py

nbd    
nbd chat.py

nbd

nbd schemas/            # Pydantic schemas

nbd    
nbd document.py

nbd    
nbd workflow.py

nbd    
nbd chat.py

nbd    
nbd vector.py

nbd

nbd api/                # API routes

nbd    
nbd health.py

nbd    
nbd documents.py

nbd    
nbd workflows.py

nbd    
nbd chat.py

nbd    
nbd vector.py

nbd

nbd services/           # Business logic

nbd    
nbd document_processor.py

nbd    
nbd embedding_service.py

nbd    
nbd vector_store.py

nbd    
nbd llm_service.py

nbd    
nbd web_search_service.py

nbd    
nbd workflow_validator.py

nbd    
nbd workflow_executor.py
```

## 
nbd Supported Models

### LLM
- OpenAI: `gpt-4`, `gpt-4-turbo`, `gpt-3.5-turbo`
- Google: `gemini-pro`, `gemini-1.5-pro`

### Embeddings
- OpenAI: `text-embedding-3-small`
- Google: `embedding-001`

## 
nbd Development

### Running Tests
```bash
pytest
```

### Database Migrations
```bash
# Initialize alembic (first time only)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## 
nbd License

MIT
