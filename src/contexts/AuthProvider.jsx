import { createContext, useContext, useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import {
  authService,
  isSupabaseConfigured,
  cartDb,
  wishlistDb,
  notificationDb,
} from '../services/supabase'
import {
  setUser,
  setAuthLoading,
  setAuthError,
  clearAuthError,
  logoutLocal,
  updateProfileLocal,
} from '../redux/slices/authSlice'
import { clearCart, addToCart } from '../redux/slices/cartSlice'
import { setNotifications, clearNotifications } from '../redux/slices/notificationSlice'
import { store } from '../redux/store'
import { toast } from 'react-toastify'

const AuthContext = createContext(null)

async function hydrateCartIntoRedux(dispatch, userId) {
  const remote = await cartDb.fetchItems(userId)
  dispatch(clearCart())
  for (const item of remote) {
    dispatch(
      addToCart({
        product: {
          id: item.id,
          name: item.name,
          slug: item.slug,
          price: item.price,
          images: [item.image],
          stock: item.stock,
          sku: item.sku,
        },
        quantity: item.quantity,
      }),
    )
  }
}

export function AuthProvider({ children }) {
  const dispatch = useDispatch()

  const hydrateUser = useCallback(
    async (session) => {
      if (!session?.user) {
        dispatch(setUser(null))
        return null
      }
      try {
        const profile = await authService.getProfile(session.user.id)
        dispatch(setUser(profile))
        try {
          const notes = await notificationDb.list(session.user.id)
          dispatch(setNotifications(notes))
        } catch {
          /* non-fatal */
        }
        return profile
      } catch {
        dispatch(
          setUser({
            id: session.user.id,
            email: session.user.email,
            name:
              session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name ||
              session.user.email,
            role: session.user.user_metadata?.role || 'customer',
            phone: '',
          }),
        )
        return null
      }
    },
    [dispatch],
  )

  useEffect(() => {
    let unsub = () => {}
    async function init() {
      if (!isSupabaseConfigured) {
        dispatch(setAuthLoading(false))
        dispatch(setUser(null))
        return
      }
      dispatch(setAuthLoading(true))
      try {
        const session = await authService.getSession()
        await hydrateUser(session)
      } catch {
        dispatch(setUser(null))
      }
      const { data } = authService.onAuthStateChange(async (_event, session) => {
        await hydrateUser(session)
      })
      unsub = () => data.subscription.unsubscribe()
    }
    init()
    return () => unsub()
  }, [dispatch, hydrateUser])

  const signIn = async ({ email, password, remember }) => {
    dispatch(clearAuthError())
    try {
      const { user } = await authService.signIn({ email, password, remember })
      await cartDb.mergeGuestCart(user.id)
      await hydrateCartIntoRedux(dispatch, user.id)
      const remoteWish = await wishlistDb.fetch(user.id)
      if (!remoteWish.length) {
        const local = wishlistDb.getLocal()
        if (local.length) await wishlistDb.sync(user.id, local)
      }
      dispatch(setUser(user))
      return user
    } catch (err) {
      dispatch(setAuthError(err.message || 'Login failed'))
      throw err
    }
  }

  const signUp = async ({ email, password, name }) => {
    dispatch(clearAuthError())
    try {
      const data = await authService.signUp({ email, password, name })
      if (data.session) {
        const profile = await authService.getProfile(data.user.id)
        await cartDb.mergeGuestCart(profile.id)
        await hydrateCartIntoRedux(dispatch, profile.id)
        dispatch(setUser(profile))
      }
      return data
    } catch (err) {
      dispatch(setAuthError(err.message || 'Signup failed'))
      throw err
    }
  }

  const signInWithGoogle = async () => {
    dispatch(clearAuthError())
    try {
      await authService.signInWithGoogle()
    } catch (err) {
      dispatch(setAuthError(err.message || 'Google sign-in failed'))
      toast.error(err.message || 'Google sign-in failed')
      throw err
    }
  }

  const signOut = async () => {
    try {
      if (isSupabaseConfigured) await authService.signOut()
    } finally {
      dispatch(logoutLocal())
      dispatch(clearNotifications())
    }
  }

  const updateProfile = async (patch) => {
    const current = store.getState().auth.user
    if (!current) return
    if (!isSupabaseConfigured) {
      dispatch(updateProfileLocal(patch))
      toast.success('Profile updated locally')
      return
    }
    const updated = await authService.updateProfile(current.id, patch)
    dispatch(setUser(updated))
    toast.success('Profile updated')
  }

  const resetPassword = (email) => authService.resetPassword(email)
  const updatePassword = (password) => authService.updatePassword(password)

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        signIn,
        signInWithGoogle,
        signUp,
        signOut,
        updateProfile,
        resetPassword,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
