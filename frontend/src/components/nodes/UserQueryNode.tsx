import React, { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { WorkflowNodeData } from '../../types'

function UserQueryNode({ data, selected }: NodeProps<WorkflowNodeData>) {
  return (
    <div className={`workflow-node ${selected ? 'selected' : ''}`}>
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-200 rounded-t-xl bg-blue-50">
        <span className="text-lg">💬</span>
        <span className="text-sm font-semibold text-gray-900">{data.label}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-xs text-gray-500">Entry point for user questions</p>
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

export default memo(UserQueryNode)
