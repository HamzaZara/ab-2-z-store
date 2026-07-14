import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: loadJSON(STORAGE_KEYS.notifications, []) || [],
    hydrated: false,
  },
  reducers: {
    setNotifications: (state, action) => {
      state.items = (action.payload || []).map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type || 'system',
        read: Boolean(n.read),
        createdAt: n.created_at || n.createdAt || new Date().toISOString(),
      }))
      state.hydrated = true
      saveJSON(STORAGE_KEYS.notifications, state.items)
    },
    addNotification: (state, action) => {
      state.items.unshift({
        id: `n-${Date.now()}`,
        read: false,
        createdAt: new Date().toISOString(),
        ...action.payload,
      })
      saveJSON(STORAGE_KEYS.notifications, state.items)
    },
    markRead: (state, action) => {
      const n = state.items.find((i) => i.id === action.payload)
      if (n) n.read = true
      saveJSON(STORAGE_KEYS.notifications, state.items)
    },
    markAllRead: (state) => {
      state.items.forEach((i) => {
        i.read = true
      })
      saveJSON(STORAGE_KEYS.notifications, state.items)
    },
    clearNotifications: (state) => {
      state.items = []
      saveJSON(STORAGE_KEYS.notifications, [])
    },
  },
})

export const { setNotifications, addNotification, markRead, markAllRead, clearNotifications } =
  notificationSlice.actions
export const selectUnreadCount = (state) =>
  state.notifications.items.filter((n) => !n.read).length

export default notificationSlice.reducer
