import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { updateNodeConfig, removeNode } from '../store/workflowSlice'
import { NodeConfig } from '../types'
import UserQueryConfig from './config/UserQueryConfig'
import KnowledgeBaseConfig from './config/KnowledgeBaseConfig'
import LLMEngineConfig from './config/LLMEngineConfig'
import OutputConfig from './config/OutputConfig'

function ConfigurationPanel() {
  const dispatch = useDispatch()
  const { nodes, selectedNodeId } = useSelector((state: RootState) => state.workflow)
  const selectedNode = nodes.find((n) => n.id === selectedNodeId)

  const handleConfigChange = (config: Partial<NodeConfig>) => {
    if (selectedNodeId) {
      dispatch(updateNodeConfig({ id: selectedNodeId, config }))
    }
  }

  const handleDelete = () => {
    if (selectedNodeId) {
      dispatch(removeNode(selectedNodeId))
    }
  }

  if (!selectedNode) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex flex-col items-center justify-center h-full text-center p-6">
          <span className="text-5xl mb-4 opacity-50">⚙️</span>
          <h3 className="text-base font-semibold text-gray-900 mb-2">No Component Selected</h3>
          <p className="text-sm text-gray-500">Click on a component in the canvas to configure it</p>
        </div>
      </div>
    )
  }

  const renderConfig = () => {
    switch (selectedNode.type) {
      case 'userQuery':
        return (
          <UserQueryConfig
            config={selectedNode.data.config}
            onChange={handleConfigChange}
          />
        )
      case 'knowledgeBase':
        return (
          <KnowledgeBaseConfig
            config={selectedNode.data.config}
            onChange={handleConfigChange}
          />
        )
      case 'llmEngine':
        return (
          <LLMEngineConfig
            config={selectedNode.data.config}
            onChange={handleConfigChange}
          />
        )
      case 'output':
        return (
          <OutputConfig
            config={selectedNode.data.config}
            onChange={handleConfigChange}
          />
        )
      default:
        return <p>Unknown component type</p>
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">Configuration</h2>
        <span className="text-xs px-2 py-1 bg-primary-500 text-white rounded">
          {selectedNode.data.label}
        </span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        {renderConfig()}
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          className="w-full py-2.5 px-4 bg-red-50 text-red-600 border border-red-600 rounded-lg text-sm font-medium transition-all hover:bg-red-600 hover:text-white"
          onClick={handleDelete}
        >
          🗑️ Delete Component
        </button>
      </div>
    </div>
  )
}

export default ConfigurationPanel
