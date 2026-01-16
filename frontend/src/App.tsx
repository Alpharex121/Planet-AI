import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from './store'
import { setMode } from './store/uiSlice'
import ComponentLibrary from './components/ComponentLibrary'
import WorkspaceCanvas from './components/WorkspaceCanvas'
import ConfigurationPanel from './components/ConfigurationPanel'
import ChatInterface from './components/ChatInterface'
import ExecutionControls from './components/ExecutionControls'
import Notifications from './components/Notifications'

function App() {
  const dispatch = useDispatch()
  const { mode } = useSelector((state: RootState) => state.ui)

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm z-50">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">🤖 AI Workflow Builder</h1>
        </div>
        
        <div className="flex-1 flex justify-center">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'build'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              onClick={() => dispatch(setMode('build'))}
            >
              🏗️ Build Stack
            </button>
            <button
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'chat'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              onClick={() => dispatch(setMode('chat'))}
            >
              💬 Chat with Stack
            </button>
          </div>
        </div>
        
        <div className="flex-1 flex justify-end">
          <ExecutionControls />
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {mode === 'build' ? (
          <>
            <aside className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
              <ComponentLibrary />
            </aside>
            <section className="flex-1 relative">
              <WorkspaceCanvas />
            </section>
            <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
              <ConfigurationPanel />
            </aside>
          </>
        ) : (
          <section className="flex-1 flex justify-center p-6 bg-gray-50">
            <ChatInterface />
          </section>
        )}
      </main>

      <Notifications />
    </div>
  )
}

export default App
