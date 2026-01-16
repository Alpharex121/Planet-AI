import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { ChatMessage } from '../types'
import * as api from '../services/api'
import { RootState } from './index'

interface ChatState {
  messages: ChatMessage[]
  isLoading: boolean
  error: string | null
}

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null
}

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (query: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState
      const { nodes, edges } = state.workflow
      const response = await api.executeWorkflow(query, { nodes, edges })
      return response
    } catch (error) {
      return rejectWithValue((error as Error).message)
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addUserMessage: (state, action: PayloadAction<string>) => {
      state.messages.push({
        id: Date.now().toString(),
        role: 'user',
        content: action.payload,
        timestamp: new Date().toISOString()
      })
    },

    addAssistantMessage: (state, action: PayloadAction<{ content: string; sources?: ChatMessage['sources'] }>) => {
      state.messages.push({
        id: Date.now().toString(),
        role: 'assistant',
        content: action.payload.content,
        sources: action.payload.sources,
        timestamp: new Date().toISOString()
      })
    },

    clearChat: (state) => {
      state.messages = []
      state.error = null
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isLoading = false
        state.messages.push({
          id: Date.now().toString(),
          role: 'assistant',
          content: action.payload.content,
          sources: action.payload.sources,
          timestamp: new Date().toISOString()
        })
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  }
})

export const { addUserMessage, addAssistantMessage, clearChat, setError } = chatSlice.actions
export default chatSlice.reducer
