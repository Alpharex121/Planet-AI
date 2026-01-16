import { WorkflowNode, WorkflowEdge, ValidationResult } from '../types'

export function validateWorkflow(nodes: WorkflowNode[], edges: WorkflowEdge[]): ValidationResult {
  const errors: string[] = []

  if (nodes.length === 0) {
    errors.push('Workflow is empty. Add at least one component.')
    return { isValid: false, errors }
  }

  const hasUserQuery = nodes.some((n) => n.type === 'userQuery')
  const hasOutput = nodes.some((n) => n.type === 'output')
  const hasLLM = nodes.some((n) => n.type === 'llmEngine')
  const llmNodes = nodes.filter((n) => n.type === 'llmEngine')
  const userQueryNodes = nodes.filter((n) => n.type === 'userQuery')
  const outputNodes = nodes.filter((n) => n.type === 'output')

  if (!hasUserQuery) {
    errors.push('Workflow must have a User Query component as entry point')
  }

  if (userQueryNodes.length > 1) {
    errors.push('Workflow can only have one User Query component')
  }

  if (!hasOutput) {
    errors.push('Workflow must have an Output component as exit point')
  }

  if (outputNodes.length > 1) {
    errors.push('Workflow can only have one Output component')
  }

  if (!hasLLM) {
    errors.push('Workflow must have an LLM Engine component')
  }

  if (llmNodes.length > 1) {
    errors.push('Workflow can only have one LLM Engine component')
  }

  // Check User Query has outgoing edge
  if (hasUserQuery) {
    const userQueryNode = userQueryNodes[0]
    const hasOutgoingEdge = edges.some((e) => e.source === userQueryNode.id)
    if (!hasOutgoingEdge) {
      errors.push('User Query must be connected to another component')
    }
  }

  // Check Output has incoming edge
  if (hasOutput) {
    const outputNode = outputNodes[0]
    const hasIncomingEdge = edges.some((e) => e.target === outputNode.id)
    if (!hasIncomingEdge) {
      errors.push('Output must receive input from another component')
    }
  }

  // Check all nodes are connected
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

export function getExecutionOrder(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  const order: WorkflowNode[] = []
  const visited = new Set<string>()
  const adjacencyList = new Map<string, string[]>()

  nodes.forEach((node) => {
    adjacencyList.set(node.id, [])
  })

  edges.forEach((edge) => {
    const neighbors = adjacencyList.get(edge.source)
    if (neighbors) {
      neighbors.push(edge.target)
    }
  })

  const startNode = nodes.find((n) => n.type === 'userQuery')
  if (!startNode) return order

  function dfs(nodeId: string): void {
    if (visited.has(nodeId)) return
    visited.add(nodeId)

    const node = nodes.find((n) => n.id === nodeId)
    if (node) {
      order.push(node)
    }

    const neighbors = adjacencyList.get(nodeId) || []
    neighbors.forEach((neighborId) => dfs(neighborId))
  }

  dfs(startNode.id)

  return order
}
