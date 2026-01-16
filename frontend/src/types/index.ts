import { Node, Edge } from 'reactflow'

export type NodeType = 'userQuery' | 'knowledgeBase' | 'llmEngine' | 'output'

export interface UserQueryConfig {
  placeholder: string
}

export interface DocumentInfo {
  id: string
  name: string
  size: number
  status: 'uploading' | 'processing' | 'processed' | 'error'
  chunks?: number
}

export interface KnowledgeBaseConfig {
  documents: DocumentInfo[]
  chunkSize: number
  chunkOverlap: number
  enabled: boolean
}

export interface LLMEngineConfig {
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  enableWebSearch: boolean
  enableKnowledgeBase: boolean
}

export interface OutputConfig {
  format: 'markdown' | 'plain' | 'html'
  showSources: boolean
}

export type NodeConfig = UserQueryConfig | KnowledgeBaseConfig | LLMEngineConfig | OutputConfig

export interface WorkflowNodeData {
  label: string
  config: NodeConfig
}

export type WorkflowNode = Node<WorkflowNodeData>
export type WorkflowEdge = Edge

export interface Workflow {
  id: string
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  createdAt: string
  updatedAt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: ChatSource[]
  timestamp: string
}

export interface ChatSource {
  name: string
  type: 'document' | 'web'
  url?: string
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export interface ExecuteResponse {
  content: string
  sources?: ChatSource[]
}

export interface ApiError {
  message: string
  code?: string
}

export type AppMode = 'build' | 'chat'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}
