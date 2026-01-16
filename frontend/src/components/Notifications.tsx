import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { removeNotification } from '../store/uiSlice'

function Notifications() {
  const dispatch = useDispatch()
  const { notifications } = useSelector((state: RootState) => state.ui)

  useEffect(() => {
    notifications.forEach((notification) => {
      const timer = setTimeout(() => {
        dispatch(removeNotification(notification.id))
      }, 5000)

      return () => clearTimeout(timer)
    })
  }, [notifications, dispatch])

  if (notifications.length === 0) return null

  const getNotificationStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white'
      case 'error':
        return 'bg-red-500 text-white'
      case 'warning':
        return 'bg-amber-500 text-white'
      case 'info':
      default:
        return 'bg-blue-500 text-white'
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return '✓'
      case 'error':
        return '✕'
      case 'warning':
        return '⚠'
      case 'info':
      default:
        return 'ℹ'
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[300px] max-w-[400px] animate-slide-in ${getNotificationStyles(
            notification.type
          )}`}
        >
          <span className="text-lg">{getIcon(notification.type)}</span>
          <span className="flex-1 text-sm">{notification.message}</span>
          <button
            className="opacity-70 hover:opacity-100 transition-opacity"
            onClick={() => dispatch(removeNotification(notification.id))}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}

export default Notifications
