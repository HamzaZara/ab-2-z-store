import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './slices/cartSlice'
import wishlistReducer from './slices/wishlistSlice'
import compareReducer from './slices/compareSlice'
import authReducer from './slices/authSlice'
import uiReducer from './slices/uiSlice'
import notificationReducer from './slices/notificationSlice'
import recentReducer from './slices/recentSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    compare: compareReducer,
    auth: authReducer,
    ui: uiReducer,
    notifications: notificationReducer,
    recent: recentReducer,
  },
})
