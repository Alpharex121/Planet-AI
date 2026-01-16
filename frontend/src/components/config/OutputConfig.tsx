import React from 'react'
import { NodeConfig, OutputConfig as OutputConfigType } from '../../types'

interface Props {
  config: NodeConfig
  onChange: (config: Partial<NodeConfig>) => void
}

function OutputConfig({ config, onChange }: Props) {
  const outputConfig = config as OutputConfigType

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Output Format
        </label>
        <select
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={outputConfig.format || 'markdown'}
          onChange={(e) => onChange({ format: e.target.value as OutputConfigType['format'] })}
        >
          <option value="markdown">Markdown</option>
          <option value="plain">Plain Text</option>
          <option value="html">HTML</option>
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-gray-900">Show Sources</span>
          <label className="relative inline-flex cursor-pointer">
            <input
              type="checkbox"
              checked={outputConfig.showSources !== false}
              onChange={(e) => onChange({ showSources: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Display source documents used in the response
        </p>
      </div>

      <div>
        <p className="text-xs text-gray-500">
          The Output component displays the final response from the LLM Engine
          and provides a chat interface for follow-up questions.
        </p>
      </div>
    </div>
  )
}

export default OutputConfig
