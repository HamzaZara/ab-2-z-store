import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'

const getInitialTheme = () => {
  const saved = localStorage.getItem(STORAGE_KEYS.theme)
  if (saved) return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: typeof window !== 'undefined' ? getInitialTheme() : 'light',
    mobileMenuOpen: false,
    searchOpen: false,
    chatOpen: false,
    megaMenuOpen: null,
    currency: localStorage.getItem(STORAGE_KEYS.currency) || 'EUR',
    language: localStorage.getItem(STORAGE_KEYS.language) || 'en',
  },
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload
      localStorage.setItem(STORAGE_KEYS.theme, action.payload)
      document.documentElement.classList.toggle('dark', action.payload === 'dark')
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
      localStorage.setItem(STORAGE_KEYS.theme, state.theme)
      document.documentElement.classList.toggle('dark', state.theme === 'dark')
    },
    setMobileMenu: (state, action) => {
      state.mobileMenuOpen = action.payload
    },
    setSearchOpen: (state, action) => {
      state.searchOpen = action.payload
    },
    setChatOpen: (state, action) => {
      state.chatOpen = action.payload
    },
    setMegaMenu: (state, action) => {
      state.megaMenuOpen = action.payload
    },
    setCurrency: (state, action) => {
      state.currency = action.payload
      localStorage.setItem(STORAGE_KEYS.currency, action.payload)
    },
    setLanguage: (state, action) => {
      state.language = action.payload
      localStorage.setItem(STORAGE_KEYS.language, action.payload)
    },
  },
})

export const {
  setTheme,
  toggleTheme,
  setMobileMenu,
  setSearchOpen,
  setChatOpen,
  setMegaMenu,
  setCurrency,
  setLanguage,
} = uiSlice.actions

export default uiSlice.reducer
