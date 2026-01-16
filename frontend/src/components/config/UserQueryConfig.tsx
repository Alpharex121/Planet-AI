import React from 'react'
import { NodeConfig, UserQueryConfig as UserQueryConfigType } from '../../types'

interface Props {
  config: NodeConfig
  onChange: (config: Partial<NodeConfig>) => void
}

function UserQueryConfig({ config, onChange }: Props) {
  const queryConfig = config as UserQueryConfigType

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Placeholder Text
        </label>
        <input
          type="text"
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 transition-colors focus:outline-none focus:border-primary-500"
          value={queryConfig.placeholder || ''}
          onChange={(e) => onChange({ placeholder: e.target.value })}
          placeholder="Enter placeholder text..."
        />
      </div>

      <div>
        <p className="text-xs text-gray-500">
          The User Query component is the entry point of your workflow.
          It captures the user's question and passes it to the next component.
        </p>
      </div>
    </div>
  )
}

export default UserQueryConfig
