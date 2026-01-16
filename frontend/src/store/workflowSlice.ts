import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { v4 as uuidv4 } from 'uuid'
import {
  WorkflowNode,
  WorkflowEdge,
  NodeType,
  NodeConfig,
  ValidationResult,
  Workflow
} from '../types'
import * as api from '../services/api'
import { getDefaultNodeConfig } from '../utils/nodeDefaults'

interface WorkflowState {
  id: string | null
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  selectedNodeId: string | null
  isValid: boolean
  validationErrors: string[]
  isBuilt: boolean
  isSaving: boolean
  isLoading: boolean
  savedWorkflows: Workflow[]
}

const initialState: WorkflowState = {
  id: null,
  name: 'Untitled Workflow',
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isValid: false,
  validationErrors: [],
  isBuilt: false,
  isSaving: false,
  isLoading: false,
  savedWorkflows: []
}

export const saveWorkflow = createAsyncThunk(
  'workflow/save',
  async (_, { getState }) => {
    const state = getState() as { workflow: WorkflowState }
    const { id, name, nodes, edges } = state.workflow
    return api.saveWorkflow({ id, name, nodes, edges })
  }
)

export const loadWorkflows = createAsyncThunk(
  'workflow/loadAll',
  async () => {
    return api.getWorkflows()
  }
)

export const loadWorkflow = createAsyncThunk(
  'workflow/load',
  async (workflowId: string) => {
    return api.getWorkflow(workflowId)
  }
)

const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {
    addNode: (state, action: PayloadAction<{ type: NodeType; position: { x: number; y: number } }>) => {
      const { type, position } = action.payload
      const nodeConfig = getDefaultNodeConfig(type)
      const newNode: WorkflowNode = {
        id: uuidv4(),
        type,
        position,
        data: {
          label: nodeConfig.label,
          config: nodeConfig.defaultConfig
        }
      }
      state.nodes.push(newNode)
      state.isBuilt = false
    },

    updateNodePosition: (state, action: PayloadAction<{ id: string; position: { x: number; y: number } }>) => {
      const { id, position } = action.payload
      const node = state.nodes.find((n) => n.id === id)
      if (node) {
        node.position = position
      }
    },

    updateNodeConfig: (state, action: PayloadAction<{ id: string; config: Partial<NodeConfig> }>) => {
      const { id, config } = action.payload
      const node = state.nodes.find((n) => n.id === id)
      if (node) {
        node.data.config = { ...node.data.config, ...config } as NodeConfig
      }
      state.isBuilt = false
    },

    removeNode: (state, action: PayloadAction<string>) => {
      const id = action.payload
      state.nodes = state.nodes.filter((n) => n.id !== id)
      state.edges = state.edges.filter((e) => e.source !== id && e.target !== id)
      if (state.selectedNodeId === id) {
        state.selectedNodeId = null
      }
      state.isBuilt = false
    },

    setNodes: (state, action: PayloadAction<WorkflowNode[]>) => {
      state.nodes = action.payload
      state.isBuilt = false
    },

    addEdge: (state, action: PayloadAction<{ source: string; target: string; sourceHandle?: string; targetHandle?: string }>) => {
      const { source, target, sourceHandle, targetHandle } = action.payload
      const existingEdge = state.edges.find(
        (e) => e.source === source && e.target === target
      )
      if (!existingEdge) {
        state.edges.push({
          id: `${source}-${target}`,
          source,
          target,
          sourceHandle,
          targetHandle
        })
      }
      state.isBuilt = false
    },

    removeEdge: (state, action: PayloadAction<string>) => {
      state.edges = state.edges.filter((e) => e.id !== action.payload)
      state.isBuilt = false
    },

    setEdges: (state, action: PayloadAction<WorkflowEdge[]>) => {
      state.edges = action.payload
      state.isBuilt = false
    },

    selectNode: (state, action: PayloadAction<string | null>) => {
      state.selectedNodeId = action.payload
    },

    clearSelection: (state) => {
      state.selectedNodeId = null
    },

    setValidation: (state, action: PayloadAction<ValidationResult>) => {
      state.isValid = action.payload.isValid
      state.validationErrors = action.payload.errors
    },

    setBuilt: (state, action: PayloadAction<boolean>) => {
      state.isBuilt = action.payload
    },

    setWorkflowName: (state, action: PayloadAction<string>) => {
      state.name = action.payload
    },

    clearWorkflow: (state) => {
      state.id = null
      state.name = 'Untitled Workflow'
      state.nodes = []
      state.edges = []
      state.selectedNodeId = null
      state.isValid = false
      state.validationErrors = []
      state.isBuilt = false
    },

    newWorkflow: (state) => {
      state.id = null
      state.name = 'Untitled Workflow'
      state.nodes = []
      state.edges = []
      state.selectedNodeId = null
      state.isValid = false
      state.validationErrors = []
      state.isBuilt = false
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveWorkflow.pending, (state) => {
        state.isSaving = true
      })
      .addCase(saveWorkflow.fulfilled, (state, action) => {
        state.isSaving = false
        state.id = action.payload.id
      })
      .addCase(saveWorkflow.rejected, (state) => {
        state.isSaving = false
      })
      .addCase(loadWorkflows.pending, (state) => {
        state.isLoading = true
      })
      .addCase(loadWorkflows.fulfilled, (state, action) => {
        state.isLoading = false
        state.savedWorkflows = action.payload
      })
      .addCase(loadWorkflows.rejected, (state) => {
        state.isLoading = false
      })
      .addCase(loadWorkflow.pending, (state) => {
        state.isLoading = true
      })
      .addCase(loadWorkflow.fulfilled, (state, action) => {
        state.isLoading = false
        state.id = action.payload.id
        state.name = action.payload.name
        state.nodes = action.payload.nodes
        state.edges = action.payload.edges
        state.isBuilt = false
      })
      .addCase(loadWorkflow.rejected, (state) => {
        state.isLoading = false
      })
  }
})

export const {
  addNode,
  updateNodePosition,
  updateNodeConfig,
  removeNode,
  setNodes,
  addEdge,
  removeEdge,
  setEdges,
  selectNode,
  clearSelection,
  setValidation,
  setBuilt,
  setWorkflowName,
  clearWorkflow,
  newWorkflow
} = workflowSlice.actions

export default workflowSlice.reducer
