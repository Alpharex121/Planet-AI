import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { v4 as uuidv4 } from 'uuid'
import { AppMode, Notification } from '../types'

interface UIState {
  mode: AppMode
  showLogs: boolean
  notifications: Notification[]
  isSidebarCollapsed: boolean
}

const initialState: UIState = {
  mode: 'build',
  showLogs: false,
  notifications: [],
  isSidebarCollapsed: false
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMode: (state, action: PayloadAction<AppMode>) => {
      state.mode = action.payload
    },

    toggleLogs: (state) => {
      state.showLogs = !state.showLogs
    },

    addNotification: (state, action: PayloadAction<Omit<Notification, 'id'>>) => {
      state.notifications.push({
        id: uuidv4(),
        ...action.payload
      })
    },

    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload)
    },

    clearNotifications: (state) => {
      state.notifications = []
    },

    toggleSidebar: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed
    }
  }
})

export const {
  setMode,
  toggleLogs,
  addNotification,
  removeNotification,
  clearNotifications,
  toggleSidebar
} = uiSlice.actions

export default uiSlice.reducer
