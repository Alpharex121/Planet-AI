import React, { useCallback, useRef } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Connection,
  NodeChange,
  EdgeChange
} from 'reactflow'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import {
  addNode,
  setNodes,
  setEdges,
  addEdge,
  selectNode,
  clearSelection
} from '../store/workflowSlice'
import { NodeType, WorkflowNode } from '../types'
import UserQueryNode from './nodes/UserQueryNode'
import KnowledgeBaseNode from './nodes/KnowledgeBaseNode'
import LLMEngineNode from './nodes/LLMEngineNode'
import OutputNode from './nodes/OutputNode'
import 'reactflow/dist/style.css'

const nodeTypes = {
  userQuery: UserQueryNode,
  knowledgeBase: KnowledgeBaseNode,
  llmEngine: LLMEngineNode,
  output: OutputNode
}

function WorkspaceCanvas() {
  const dispatch = useDispatch()
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const { nodes, edges, selectedNodeId } = useSelector((state: RootState) => state.workflow)

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const updatedNodes = nodes.map((node) => {
        const change = changes.find((c) => 'id' in c && c.id === node.id)
        if (change) {
          if (change.type === 'position' && 'position' in change && change.position) {
            return { ...node, position: change.position }
          }
        }
        return node
      })

      const removedNodes = changes.filter((c) => c.type === 'remove')
      if (removedNodes.length > 0) {
        const filteredNodes = updatedNodes.filter(
          (node) => !removedNodes.find((r) => 'id' in r && r.id === node.id)
        )
        dispatch(setNodes(filteredNodes))
      } else {
        const positionChanges = changes.filter((c) => c.type === 'position' && 'position' in c && c.position)
        if (positionChanges.length > 0) {
          dispatch(setNodes(updatedNodes))
        }
      }
    },
    [nodes, dispatch]
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const removedEdges = changes.filter((c) => c.type === 'remove')
      if (removedEdges.length > 0) {
        const filteredEdges = edges.filter(
          (edge) => !removedEdges.find((r) => 'id' in r && r.id === edge.id)
        )
        dispatch(setEdges(filteredEdges))
      }
    },
    [edges, dispatch]
  )

  const onConnect = useCallback(
    (params: Connection) => {
      if (params.source && params.target) {
        dispatch(
          addEdge({
            source: params.source,
            target: params.target,
            sourceHandle: params.sourceHandle || undefined,
            targetHandle: params.targetHandle || undefined
          })
        )
      }
    },
    [dispatch]
  )

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: WorkflowNode) => {
      dispatch(selectNode(node.id))
    },
    [dispatch]
  )

  const onPaneClick = useCallback(() => {
    dispatch(clearSelection())
  }, [dispatch])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData('application/reactflow') as NodeType
      if (!type) {
        return
      }

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect()
      if (!reactFlowBounds) return

      const position = {
        x: event.clientX - reactFlowBounds.left - 100,
        y: event.clientY - reactFlowBounds.top - 30
      }

      dispatch(addNode({ type, position }))
    },
    [dispatch]
  )

  const styledNodes = nodes.map((node) => ({
    ...node,
    selected: node.id === selectedNodeId
  }))

  return (
    <div className="w-full h-full relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={styledNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background color="#e2e8f0" gap={15} />
        <Controls className="!shadow-md !rounded-lg !overflow-hidden" />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case 'userQuery':
                return '#3b82f6'
              case 'knowledgeBase':
                return '#8b5cf6'
              case 'llmEngine':
                return '#22c55e'
              case 'output':
                return '#f59e0b'
              default:
                return '#64748b'
            }
          }}
          maskColor="rgba(248, 250, 252, 0.8)"
          className="!bg-white !rounded-lg !shadow-md !overflow-hidden"
        />
      </ReactFlow>

      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-gray-500">
            <span className="text-5xl block mb-4">🎨</span>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Building Your Workflow</h3>
            <p className="text-sm">Drag components from the left panel or double-click to add them</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkspaceCanvas
