import React, { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { WorkflowNodeData } from '../../types'

function OutputNode({ data, selected }: NodeProps<WorkflowNodeData>) {
  return (
    <div className={`workflow-node ${selected ? 'selected' : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        id="input"
        className="node-handle target-handle"
      />
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-200 rounded-t-xl bg-amber-50">
        <span className="text-lg">📤</span>
        <span className="text-sm font-semibold text-gray-900">{data.label}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-xs text-gray-500">Display final response</p>
      </div>
    </div>
  )
}

export default memo(OutputNode)
