import React from 'react'
import { useDispatch } from 'react-redux'
import { addNode } from '../store/workflowSlice'
import { NodeType } from '../types'

interface ComponentInfo {
  type: NodeType
  label: string
  icon: string
  description: string
  color: string
}

const components: ComponentInfo[] = [
  {
    type: 'userQuery',
    label: 'User Query',
    icon: '💬',
    description: 'Entry point for user input',
    color: 'border-l-blue-500'
  },
  {
    type: 'knowledgeBase',
    label: 'Knowledge Base',
    icon: '📚',
    description: 'Document storage & retrieval',
    color: 'border-l-purple-500'
  },
  {
    type: 'llmEngine',
    label: 'LLM Engine',
    icon: '🤖',
    description: 'AI model processing',
    color: 'border-l-green-500'
  },
  {
    type: 'output',
    label: 'Output',
    icon: '📤',
    description: 'Display final response',
    color: 'border-l-amber-500'
  }
]

function ComponentLibrary() {
  const dispatch = useDispatch()

  const onDragStart = (event: React.DragEvent, componentType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', componentType)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleDoubleClick = (componentType: NodeType) => {
    dispatch(
      addNode({
        type: componentType,
        position: { x: 250, y: 150 + Math.random() * 100 }
      })
    )
  }

  return (
    <div className="flex flex-col h-full p-4">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Components</h2>
        <p className="text-xs text-gray-500">Drag or double-click to add</p>
      </div>

      <div className="flex flex-col gap-2 flex-1">
        {components.map((component) => (
          <div
            key={component.type}
            className={`flex items-center gap-3 p-3 bg-gray-50 border-2 border-transparent border-l-4 ${component.color} rounded-lg cursor-grab transition-all hover:border-gray-300 hover:translate-x-1 hover:shadow-md active:cursor-grabbing`}
            draggable
            onDragStart={(e) => onDragStart(e, component.type)}
            onDoubleClick={() => handleDoubleClick(component.type)}
          >
            <div className="text-2xl w-10 h-10 flex items-center justify-center bg-white rounded">
              {component.icon}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-gray-900">{component.label}</span>
              <span className="text-xs text-gray-500">{component.description}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Quick Tips</h3>
        <ul className="text-xs text-gray-500 space-y-1">
          <li className="pl-4 relative before:content-['→'] before:absolute before:left-0 before:text-primary-500">
            Start with User Query
          </li>
          <li className="pl-4 relative before:content-['→'] before:absolute before:left-0 before:text-primary-500">
            End with Output
          </li>
          <li className="pl-4 relative before:content-['→'] before:absolute before:left-0 before:text-primary-500">
            Add one LLM Engine
          </li>
          <li className="pl-4 relative before:content-['→'] before:absolute before:left-0 before:text-primary-500">
            Connect all components
          </li>
        </ul>
      </div>
    </div>
  )
}

export default ComponentLibrary
