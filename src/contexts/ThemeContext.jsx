import { createContext, useContext, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setTheme, toggleTheme } from '../redux/slices/uiSlice'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const theme = useSelector((s) => s.ui.theme)
  const dispatch = useDispatch()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: (t) => dispatch(setTheme(t)),
        toggleTheme: () => dispatch(toggleTheme()),
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
