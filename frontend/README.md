# AI Workflow Builder - Frontend

A **No-Code/Low-Code** web application for visually creating and executing AI-powered workflows using drag-and-drop components.

## 🚀 Features

- **Drag & Drop Canvas** - Build workflows visually using React Flow
- **Component Library** - User Query, Knowledge Base, LLM Engine, Output
- **Configuration Panel** - Configure each component with model selection, temperature, system prompts, etc.
- **Workflow Validation** - Validates workflow structure on Build
- **Chat Interface** - Execute workflows through a conversational UI
- **Backend Persistence** - Save workflows to backend API
- **Mock Mode** - Test frontend without backend running

## 📋 Prerequisites

- Node.js 18+ 
- npm 9+ or yarn

## 🛠️ Setup & Installation

### 1. Install Dependencies

```bash
cd build/frontend
npm install
```

### 2. Configure Environment

Copy the `.env` file or create one:

```bash
# .env
VITE_USE_MOCK=true          # Set to 'false' to use real backend
VITE_API_BASE_URL=/api      # Backend API base URL
```

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**

### 4. Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### 5. Preview Production Build

```bash
npm run preview
```

## 🎮 Usage Guide

### Build Mode

1. **Add Components** - Drag components from the left panel onto the canvas, or double-click to add
2. **Connect Nodes** - Click and drag from output handle (green) to input handle (purple)
3. **Configure Nodes** - Click on a node to open its configuration in the right panel
4. **Build Workflow** - Click "▶️ Build Stack" to validate and save

### Chat Mode

1. **Build First** - Ensure workflow is built and validated
2. **Switch to Chat** - Click "💬 Chat" or use the mode toggle
3. **Ask Questions** - Type your query and press Send
4. **View Responses** - AI responses appear with optional source citations

## 📁 Project Structure

```
src/
├── main.tsx                 # App entry point
├── App.tsx                  # Root component
├── index.css                # Global styles + Tailwind
├── types/
│   └── index.ts             # TypeScript interfaces
├── store/
│   ├── index.ts             # Redux store configuration
│   ├── workflowSlice.ts     # Workflow state management
│   ├── chatSlice.ts         # Chat state management
│   └── uiSlice.ts           # UI state management
├── services/
│   └── api.ts               # API client (mock + real)
├── utils/
│   ├── validation.ts        # Workflow validation logic
│   └── nodeDefaults.ts      # Default node configurations
├── components/
│   ├── ComponentLibrary.tsx # Draggable component list
│   ├── WorkspaceCanvas.tsx  # React Flow canvas
│   ├── ConfigurationPanel.tsx
│   ├── ChatInterface.tsx
│   ├── ExecutionControls.tsx
│   ├── Notifications.tsx
│   ├── nodes/               # Custom React Flow nodes
│   │   ├── UserQueryNode.tsx
│   │   ├── KnowledgeBaseNode.tsx
│   │   ├── LLMEngineNode.tsx
│   │   └── OutputNode.tsx
│   └── config/              # Node configuration forms
│       ├── UserQueryConfig.tsx
│       ├── KnowledgeBaseConfig.tsx
│       ├── LLMEngineConfig.tsx
│       └── OutputConfig.tsx
```

## 🔌 API Endpoints (Expected Backend)

When `VITE_USE_MOCK=false`, the frontend expects these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload documents to knowledge base |
| POST | `/api/workflow/validate` | Validate workflow structure |
| POST | `/api/workflow/execute` | Execute workflow with query |
| GET | `/api/workflows` | List saved workflows |
| POST | `/api/workflows` | Create new workflow |
| PUT | `/api/workflows/:id` | Update existing workflow |
| DELETE | `/api/workflows/:id` | Delete workflow |
| POST | `/api/vector/search` | Search vector store |

## 🧩 Component Types

### User Query
- Entry point for user input
- Configuration: Placeholder text

### Knowledge Base
- Document upload and retrieval
- Configuration: Upload files, chunk size, chunk overlap, enable/disable

### LLM Engine
- AI model processing
- Configuration: Model selection, temperature, max tokens, system prompt, web search toggle, KB toggle

### Output
- Display final response
- Configuration: Output format (markdown/plain/html), show sources toggle

## 🔧 Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Flow** - Node-based canvas
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## 📝 Workflow Validation Rules

- Must have exactly **one** User Query component
- Must have exactly **one** Output component  
- Must have exactly **one** LLM Engine component
- All components must be connected
- User Query must have outgoing connection
- Output must have incoming connection

## 🐛 Troubleshooting

### "Please build the workflow first"
Click "▶️ Build Stack" to validate and save your workflow before chatting.

### Components not connecting
Drag from the **green handle** (output) to the **purple handle** (input).

### Mock mode not working
Ensure `VITE_USE_MOCK=true` in your `.env` file and restart the dev server.

## 📄 License

MIT
