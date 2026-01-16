import React, { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { WorkflowNodeData, LLMEngineConfig } from '../../types'

function LLMEngineNode({ data, selected }: NodeProps<WorkflowNodeData>) {
  const config = data.config as LLMEngineConfig

  return (
    <div className={`workflow-node ${selected ? 'selected' : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        id="input"
        className="node-handle target-handle"
      />
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-200 rounded-t-xl bg-green-50">
        <span className="text-lg">🤖</span>
        <span className="text-sm font-semibold text-gray-900">{data.label}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-xs text-gray-500 mb-2">AI model processing</p>
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">
            {config?.model || 'GPT-4'}
          </span>
          {config?.enableWebSearch && (
            <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">🌐 Web</span>
          )}
          {config?.enableKnowledgeBase && (
            <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">📚 KB</span>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="node-handle source-handle"
      />
    </div>
  )
}

export default memo(LLMEngineNode)
