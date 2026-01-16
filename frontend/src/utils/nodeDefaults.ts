import {
  NodeType,
  UserQueryConfig,
  KnowledgeBaseConfig,
  LLMEngineConfig,
  OutputConfig,
  NodeConfig
} from '../types'

interface NodeConfigDefault {
  label: string
  defaultConfig: NodeConfig
}

export function getDefaultNodeConfig(type: NodeType): NodeConfigDefault {
  switch (type) {
    case 'userQuery':
      return {
        label: 'User Query',
        defaultConfig: {
          placeholder: 'Enter your question...'
        } as UserQueryConfig
      }
    case 'knowledgeBase':
      return {
        label: 'Knowledge Base',
        defaultConfig: {
          documents: [],
          chunkSize: 500,
          chunkOverlap: 50,
          enabled: true
        } as KnowledgeBaseConfig
      }
    case 'llmEngine':
      return {
        label: 'LLM Engine',
        defaultConfig: {
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 2048,
          systemPrompt: 'You are a helpful AI assistant.',
          enableWebSearch: false,
          enableKnowledgeBase: true
        } as LLMEngineConfig
      }
    case 'output':
      return {
        label: 'Output',
        defaultConfig: {
          format: 'markdown',
          showSources: true
        } as OutputConfig
      }
    default:
      return {
        label: 'Unknown',
        defaultConfig: {} as NodeConfig
      }
  }
}
