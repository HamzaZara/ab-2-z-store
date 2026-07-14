import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: true,
    error: null,
    initialized: false,
  },
  reducers: {
    setAuthLoading: (state, action) => {
      state.loading = action.payload
    },
    setUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = Boolean(action.payload)
      state.loading = false
      state.initialized = true
      state.error = null
    },
    setAuthError: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
    clearAuthError: (state) => {
      state.error = null
    },
    updateProfileLocal: (state, action) => {
      if (!state.user) return
      state.user = { ...state.user, ...action.payload }
    },
    logoutLocal: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.loading = false
      state.error = null
    },
  },
})

export const {
  setAuthLoading,
  setUser,
  setAuthError,
  clearAuthError,
  updateProfileLocal,
  logoutLocal,
} = authSlice.actions

// Compat exports used by older pages — prefer AuthProvider methods
export const updateProfile = updateProfileLocal
export const logout = logoutLocal
export const login = () => ({ type: 'auth/noop' })
export const signup = () => ({ type: 'auth/noop' })

export default authSlice.reducer
