import { WorkflowNode, WorkflowEdge, ExecuteResponse, Workflow, DocumentInfo, ValidationResult } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const mockDelay = (ms = 1000) => new Promise((resolve) => setTimeout(resolve, ms))

// Document Upload
export async function uploadDocument(file: File, knowledgeBaseId: string): Promise<DocumentInfo> {
  if (USE_MOCK) {
    await mockDelay(1500)
    return {
      id: `doc-${Date.now()}`,
      name: file.name,
      size: file.size,
      chunks: Math.ceil(file.size / 500),
      status: 'processed'
    }
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('knowledge_base_id', knowledgeBaseId)

  const response = await fetch(`${API_BASE_URL}/documents/upload`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    throw new Error('Failed to upload document')
  }

  return response.json()
}

// Workflow Validation
export async function validateWorkflow(nodes: WorkflowNode[], edges: WorkflowEdge[]): Promise<ValidationResult> {
  if (USE_MOCK) {
    await mockDelay(500)
    const errors: string[] = []

    const hasUserQuery = nodes.some((n) => n.type === 'userQuery')
    const hasOutput = nodes.some((n) => n.type === 'output')
    const hasLLM = nodes.some((n) => n.type === 'llmEngine')
    const llmCount = nodes.filter((n) => n.type === 'llmEngine').length
    const userQueryCount = nodes.filter((n) => n.type === 'userQuery').length
    const outputCount = nodes.filter((n) => n.type === 'output').length

    if (!hasUserQuery) {
      errors.push('Workflow must start with a User Query component')
    }
    if (userQueryCount > 1) {
      errors.push('Workflow can only have one User Query component')
    }
    if (!hasOutput) {
      errors.push('Workflow must end with an Output component')
    }
    if (outputCount > 1) {
      errors.push('Workflow can only have one Output component')
    }
    if (!hasLLM) {
      errors.push('Workflow must contain an LLM Engine component')
    }
    if (llmCount > 1) {
      errors.push('Workflow must have exactly one LLM Engine component')
    }

    // Check connections
    const connectedNodes = new Set<string>()
    edges.forEach((edge) => {
      connectedNodes.add(edge.source)
      connectedNodes.add(edge.target)
    })

    if (nodes.length > 1) {
      nodes.forEach((node) => {
        if (!connectedNodes.has(node.id)) {
          errors.push(`Component "${node.data.label}" is not connected to the workflow`)
        }
      })
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  const response = await fetch(`${API_BASE_URL}/workflow/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodes, edges })
  })

  if (!response.ok) {
    throw new Error('Failed to validate workflow')
  }

  return response.json()
}

// Workflow Execution
export async function executeWorkflow(
  query: string,
  workflow: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }
): Promise<ExecuteResponse> {
  if (USE_MOCK) {
    await mockDelay(2000)

    const llmNode = workflow.nodes.find((n) => n.type === 'llmEngine')
    const kbNode = workflow.nodes.find((n) => n.type === 'knowledgeBase')
    const config = (llmNode?.data?.config as { model?: string; temperature?: number; enableKnowledgeBase?: boolean; enableWebSearch?: boolean }) || {}
    const kbConfig = (kbNode?.data?.config as { documents?: DocumentInfo[] }) || {}

    let response = `Based on your query: "${query}"\n\n`

    if (config.enableKnowledgeBase && kbConfig.documents && kbConfig.documents.length > 0) {
      response += `I found relevant information in your knowledge base.\n\n`
    }

    if (config.enableWebSearch) {
      response += `I also searched the web for the latest information.\n\n`
    }

    response += `Here's my analysis:\n\n`
    response += `This is a mock response demonstrating the workflow execution. `
    response += `In production, this would be processed by ${config.model || 'GPT-4'} `
    response += `with temperature ${config.temperature || 0.7}.\n\n`
    response += `The workflow successfully processed your query through all connected components.`

    return {
      content: response,
      sources: config.enableKnowledgeBase && kbConfig.documents && kbConfig.documents.length > 0
        ? [{ name: 'Knowledge Base', type: 'document' }]
        : []
    }
  }

  const response = await fetch(`${API_BASE_URL}/workflow/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, workflow })
  })

  if (!response.ok) {
    throw new Error('Failed to execute workflow')
  }

  return response.json()
}

// Save Workflow
export async function saveWorkflow(workflow: {
  id: string | null
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}): Promise<Workflow> {
  if (USE_MOCK) {
    await mockDelay(800)
    const now = new Date().toISOString()
    return {
      id: workflow.id || `wf-${Date.now()}`,
      name: workflow.name,
      nodes: workflow.nodes,
      edges: workflow.edges,
      createdAt: now,
      updatedAt: now
    }
  }

  const method = workflow.id ? 'PUT' : 'POST'
  const url = workflow.id
    ? `${API_BASE_URL}/workflows/${workflow.id}`
    : `${API_BASE_URL}/workflows`

  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workflow)
  })

  if (!response.ok) {
    throw new Error('Failed to save workflow')
  }

  return response.json()
}

// Get Workflows
export async function getWorkflows(): Promise<Workflow[]> {
  if (USE_MOCK) {
    await mockDelay(500)
    return []
  }

  const response = await fetch(`${API_BASE_URL}/workflows`)

  if (!response.ok) {
    throw new Error('Failed to load workflows')
  }

  return response.json()
}

// Get Single Workflow
export async function getWorkflow(id: string): Promise<Workflow> {
  if (USE_MOCK) {
    await mockDelay(500)
    throw new Error('Workflow not found')
  }

  const response = await fetch(`${API_BASE_URL}/workflows/${id}`)

  if (!response.ok) {
    throw new Error('Failed to load workflow')
  }

  return response.json()
}

// Delete Workflow
export async function deleteWorkflow(id: string): Promise<void> {
  if (USE_MOCK) {
    await mockDelay(500)
    return
  }

  const response = await fetch(`${API_BASE_URL}/workflows/${id}`, {
    method: 'DELETE'
  })

  if (!response.ok) {
    throw new Error('Failed to delete workflow')
  }
}

// Vector Search
export async function searchVector(query: string, knowledgeBaseId: string): Promise<{ results: Array<{ content: string; score: number }> }> {
  if (USE_MOCK) {
    await mockDelay(800)
    return {
      results: [
        { content: 'Mock result 1', score: 0.95 },
        { content: 'Mock result 2', score: 0.87 }
      ]
    }
  }

  const response = await fetch(`${API_BASE_URL}/vector/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, knowledge_base_id: knowledgeBaseId })
  })

  if (!response.ok) {
    throw new Error('Failed to search vector store')
  }

  return response.json()
}
