import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { setValidation, setBuilt, clearWorkflow, saveWorkflow } from '../store/workflowSlice'
import { setMode, addNotification } from '../store/uiSlice'
import { clearChat } from '../store/chatSlice'
import { validateWorkflow } from '../utils/validation'

function ExecutionControls() {
  const dispatch = useDispatch<AppDispatch>()
  const { nodes, edges, isBuilt, validationErrors, isSaving } = useSelector(
    (state: RootState) => state.workflow
  )
  const { mode } = useSelector((state: RootState) => state.ui)
  const [showErrors, setShowErrors] = useState(false)

  const handleBuild = async () => {
    // Validate workflow only when Build is clicked
    const result = validateWorkflow(nodes, edges)
    dispatch(setValidation({ isValid: result.isValid, errors: result.errors }))

    if (result.isValid) {
      // Save to backend
      try {
        await dispatch(saveWorkflow()).unwrap()
        dispatch(setBuilt(true))
        dispatch(
          addNotification({
            type: 'success',
            message: 'Workflow built and saved successfully! Ready to chat.'
          })
        )
      } catch {
        dispatch(
          addNotification({
            type: 'error',
            message: 'Failed to save workflow to backend.'
          })
        )
      }
    } else {
      setShowErrors(true)
      dispatch(
        addNotification({
          type: 'error',
          message: 'Workflow validation failed. Please fix the errors.'
        })
      )
    }
  }

  const handleChat = () => {
    if (!isBuilt) {
      dispatch(
        addNotification({
          type: 'warning',
          message: 'Please build the workflow first before chatting.'
        })
      )
      return
    }
    dispatch(setMode('chat'))
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the workflow?')) {
      dispatch(clearWorkflow())
      dispatch(clearChat())
    }
  }

  return (
    <div className="flex items-center gap-2 relative">
      {mode === 'build' && (
        <>
          <button
            className="flex items-center gap-1.5 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium transition-colors hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleBuild}
            disabled={nodes.length === 0 || isSaving}
          >
            {isSaving ? '⏳' : '▶️'} Build Stack
          </button>
          <button
            className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium transition-colors hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleChat}
            disabled={!isBuilt}
          >
            💬 Chat
          </button>
          <button
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-sm font-medium transition-colors hover:bg-red-500 hover:text-white hover:border-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleClear}
            disabled={nodes.length === 0}
          >
            🗑️
          </button>
        </>
      )}

      {showErrors && validationErrors.length > 0 && (
        <div className="absolute top-full right-0 mt-2 bg-white border border-red-500 rounded-lg shadow-lg min-w-[300px] z-50">
          <div className="flex items-center justify-between px-4 py-3 bg-red-50 border-b border-gray-200 font-semibold text-red-600">
            <span>Validation Errors</span>
            <button onClick={() => setShowErrors(false)} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>
          <ul className="p-4">
            {validationErrors.map((error, index) => (
              <li key={index} className="py-2 text-sm text-gray-900 border-b border-gray-100 last:border-0">
                ⚠️ {error}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default ExecutionControls
