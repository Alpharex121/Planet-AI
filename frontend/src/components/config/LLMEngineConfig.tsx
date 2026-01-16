import React from 'react'
import { NodeConfig, LLMEngineConfig as LLMEngineConfigType } from '../../types'

interface Props {
  config: NodeConfig
  onChange: (config: Partial<NodeConfig>) => void
}

const models = [
  { value: 'gpt-4', label: 'GPT-4' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
  { value: 'gemini-pro', label: 'Gemini Pro' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
  { value: 'claude-3-opus', label: 'Claude 3 Opus' },
  { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet' }
]

function LLMEngineConfig({ config, onChange }: Props) {
  const llmConfig = config as LLMEngineConfigType

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Model
        </label>
        <select
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={llmConfig.model || 'gpt-4'}
          onChange={(e) => onChange({ model: e.target.value })}
        >
          {models.map((model) => (
            <option key={model.value} value={model.value}>
              {model.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Temperature <span className="text-gray-400 ml-2">{llmConfig.temperature || 0.7}</span>
        </label>
        <input
          type="range"
          className="w-full"
          min="0"
          max="2"
          step="0.1"
          value={llmConfig.temperature || 0.7}
          onChange={(e) => onChange({ temperature: parseFloat(e.target.value) })}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Max Tokens
        </label>
        <input
          type="number"
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={llmConfig.maxTokens || 2048}
          onChange={(e) => onChange({ maxTokens: parseInt(e.target.value) })}
          min={100}
          max={8192}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          System Prompt
        </label>
        <textarea
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500 min-h-[80px] resize-y"
          value={llmConfig.systemPrompt || ''}
          onChange={(e) => onChange({ systemPrompt: e.target.value })}
          placeholder="You are a helpful AI assistant..."
          rows={4}
        />
      </div>

      <div>
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-gray-900">Enable Web Search</span>
          <label className="relative inline-flex cursor-pointer">
            <input
              type="checkbox"
              checked={llmConfig.enableWebSearch || false}
              onChange={(e) => onChange({ enableWebSearch: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Use SerpAPI or Brave Search for real-time information
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-gray-900">Use Knowledge Base</span>
          <label className="relative inline-flex cursor-pointer">
            <input
              type="checkbox"
              checked={llmConfig.enableKnowledgeBase !== false}
              onChange={(e) => onChange({ enableKnowledgeBase: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Include context from uploaded documents
        </p>
      </div>
    </div>
  )
}

export default LLMEngineConfig
