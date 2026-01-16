# AI Workflow Builder - Complete Setup Guide

A **No-Code/Low-Code** web application for visually creating and executing AI-powered workflows using drag-and-drop components.

![Architecture](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-blue)
![Architecture](https://img.shields.io/badge/Backend-FastAPI-green)
![Architecture](https://img.shields.io/badge/Database-PostgreSQL-blue)
![Architecture](https://img.shields.io/badge/Vector%20Store-ChromaDB-orange)

---

## 📋 Table of Contents

- [Prerequisites](#-prerequisites)
- [Quick Start (Docker)](#-quick-start-docker)
- [Manual Setup](#-manual-setup)
- [Configuration](#-configuration)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Architecture](#-architecture)
- [Troubleshooting](#-troubleshooting)

---

## 📦 Prerequisites

### Required
- **Node.js** 18+ and npm 9+
- **Python** 3.11+
- **PostgreSQL** 15+ (or Docker)
- **API Key** for at least one LLM provider:
  - OpenAI API Key, OR
  - Google Gemini API Key

### Optional
- **Docker** & **Docker Compose** (recommended for easy setup)
- **SerpAPI** or **Brave Search** API key (for web search feature)

---

## 🚀 Quick Start (Docker)

The fastest way to get everything running:

```bash
# 1. Clone and navigate to build directory
cd build

# 2. Configure environment variables
cp backend/.env.example backend/.env

# 3. Edit backend/.env and add your API keys
#    At minimum, set OPENAI_API_KEY or GOOGLE_API_KEY

# 4. Start all services with Docker Compose
cd backend
docker-compose up -d

# 5. Access the application
#    Frontend: http://localhost:3000
#    Backend:  http://localhost:8000
#    API Docs: http://localhost:8000/docs
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## 🛠 Manual Setup

### Step 1: Start PostgreSQL

**Option A: Using Docker**
```bash
docker run -d \
  --name workflow-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=workflow_builder \
  -p 5432:5432 \
  postgres:15-alpine
```

**Option B: Local PostgreSQL**
```bash
# Create database
psql -U postgres -c "CREATE DATABASE workflow_builder;"
```

---

### Step 2: Setup Backend

```bash
# Navigate to backend directory
cd build/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
```

**Edit `.env` file with your settings:**
```env
# Required: At least one LLM provider
OPENAI_API_KEY=sk-your-openai-key-here
# OR
GOOGLE_API_KEY=your-google-api-key-here

# Database (update if not using defaults)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/workflow_builder

# Optional: Web search
SERPAPI_API_KEY=your-serpapi-key
# OR
BRAVE_API_KEY=your-brave-api-key
```

**Start the backend:**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

✅ Backend running at: http://localhost:8000

---

### Step 3: Setup Frontend

**Open a new terminal:**

```bash
# Navigate to frontend directory
cd build/frontend

# Install dependencies
npm install

# Configure environment (optional - defaults work for local dev)
cp .env .env.local
```

**Edit `.env.local` if needed:**
```env
# Use mock API (no backend needed)
VITE_USE_MOCK=true

# Use real backend
VITE_USE_MOCK=false
VITE_API_BASE_URL=/api
```

**Start the frontend:**
```bash
npm run dev
```

✅ Frontend running at: http://localhost:3000

---

## ⚙️ Configuration

### Backend Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/workflow_builder` |
| `OPENAI_API_KEY` | Yes* | OpenAI API key | - |
| `GOOGLE_API_KEY` | Yes* | Google Gemini API key | - |
| `SERPAPI_API_KEY` | No | SerpAPI key for web search | - |
| `BRAVE_API_KEY` | No | Brave Search API key | - |
| `DEFAULT_LLM_PROVIDER` | No | `openai` or `gemini` | `openai` |
| `CHROMA_PERSIST_DIRECTORY` | No | ChromaDB storage path | `./chroma_data` |

*At least one LLM provider key is required

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_USE_MOCK` | Use mock API responses | `true` |
| `VITE_API_BASE_URL` | Backend API URL | `/api` |

---

## 📖 Usage Guide

### Building a Workflow

1. **Open the application** at http://localhost:3000

2. **Add Components** (left panel):
   - Drag **User Query** onto the canvas (entry point)
   - Drag **Knowledge Base** (optional - for document context)
   - Drag **LLM Engine** (required - AI processing)
   - Drag **Output** (required - display results)

3. **Connect Components**:
   - Click the green handle (output) of one node
   - Drag to the purple handle (input) of another
   - Connect: User Query → Knowledge Base → LLM Engine → Output

4. **Configure Components** (right panel):
   - Click on each node to configure
   - **LLM Engine**: Select model, temperature, system prompt
   - **Knowledge Base**: Upload documents

5. **Build the Workflow**:
   - Click **"▶️ Build Stack"** to validate
   - Fix any validation errors shown

6. **Chat with Your Workflow**:
   - Click **"💬 Chat"** to open chat interface
   - Type your question and press Send

### Workflow Requirements

- ✅ Exactly **one** User Query component
- ✅ Exactly **one** Output component
- ✅ Exactly **one** LLM Engine component
- ✅ All components must be connected
- ✅ User Query must have outgoing connection
- ✅ Output must have incoming connection

---

## 📚 API Documentation

Once the backend is running:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

```
POST /api/documents/upload     - Upload documents
POST /api/workflows/           - Create workflow
POST /api/workflows/validate   - Validate workflow
POST /api/workflows/execute    - Execute workflow
POST /api/chat/query           - Send chat message
POST /api/vector/search        - Search knowledge base
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Component   │  │   Canvas     │  │    Config    │          │
│  │   Library    │  │ (React Flow) │  │    Panel     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                           │                                      │
│  ┌────────────────────────┴────────────────────────┐            │
│  │              Redux Store (State)                 │            │
│  └────────────────────────┬────────────────────────┘            │
└───────────────────────────┼─────────────────────────────────────┘
                            │ HTTP/REST
┌───────────────────────────┼─────────────────────────────────────┐
│                         BACKEND                                  │
│  ┌────────────────────────┴────────────────────────┐            │
│  │                  FastAPI Router                  │            │
│  └────────────────────────┬────────────────────────┘            │
│                           │                                      │
│  ┌──────────┐  ┌──────────┴───────────┐  ┌──────────┐          │
│  │ Document │  │  Workflow Executor   │  │   LLM    │          │
│  │Processor │  │  (Graph Traversal)   │  │ Service  │          │
│  └────┬─────┘  └──────────────────────┘  └────┬─────┘          │
│       │                                        │                 │
│  ┌────┴─────┐                            ┌────┴─────┐           │
│  │ ChromaDB │                            │  OpenAI  │           │
│  │ (Vectors)│                            │  Gemini  │           │
│  └──────────┘                            └──────────┘           │
│       │                                                          │
│  ┌────┴─────────────────────────────────────────────┐           │
│  │              PostgreSQL (Persistence)             │           │
│  └───────────────────────────────────────────────────┘           │
└──────────────────────────────────────────────────────────────────┘
```

### Workflow Execution Flow

```
User Query → Knowledge Base (optional) → LLM Engine → Output
     │              │                         │           │
     │              ├─ Vector Search          ├─ GPT/Gemini
     │              └─ Context Retrieval      └─ Web Search
     │                                                    │
     └──────────────────── Response ──────────────────────┘
```

---

## 🐛 Troubleshooting

### Backend Issues

**Database connection failed**
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check connection string in .env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/workflow_builder
```

**OpenAI API error**
```bash
# Verify API key is set
echo $OPENAI_API_KEY

# Check .env file has no quotes around the key
OPENAI_API_KEY=sk-xxxxx  # Correct
OPENAI_API_KEY="sk-xxxxx"  # May cause issues
```

**Port already in use**
```bash
# Find and kill process on port 8000
lsof -i :8000
kill -9 <PID>
```

### Frontend Issues

**"Please build the workflow first"**
- Click "▶️ Build Stack" before trying to chat
- Fix any validation errors shown

**Components not connecting**
- Drag from **green** handle (output) to **purple** handle (input)
- Ensure you're connecting compatible nodes

**API calls failing**
- Check backend is running on port 8000
- Set `VITE_USE_MOCK=false` in `.env.local`
- Restart frontend dev server

### Docker Issues

**Container won't start**
```bash
# Check logs
docker-compose logs backend

# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

**Volume permissions**
```bash
# Fix permissions for uploads/chroma_data
chmod -R 755 uploads chroma_data
```

---

## 📁 Project Structure

```
build/
├── README.md           # This file
├── frontend/           # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── store/      # Redux slices
│   │   ├── services/   # API client
│   │   ├── types/      # TypeScript types
│   │   └── utils/      # Utilities
│   ├── package.json
│   └── README.md
│
└── backend/            # FastAPI + PostgreSQL + ChromaDB
    ├── app/
    │   ├── api/        # Route handlers
    │   ├── models/     # SQLAlchemy models
    │   ├── schemas/    # Pydantic schemas
    │   └── services/   # Business logic
    ├── requirements.txt
    ├── Dockerfile
    ├── docker-compose.yml
    └── README.md
```

---

## 🚢 Production Deployment

### Build for Production

```bash
# Frontend
cd frontend
npm run build
# Output in dist/

# Backend
cd backend
docker build -t workflow-backend .
```

### Environment Variables for Production

```env
APP_ENV=production
DEBUG=false
SECRET_KEY=<strong-random-key>
DATABASE_URL=<production-database-url>
```

---

## 📄 License

MIT License

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Happy Building! 🚀**
