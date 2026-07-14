import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const persisted = loadJSON(STORAGE_KEYS.cart, { items: [], coupon: null, saveForLater: [] })

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: persisted.items || [],
    coupon: persisted.coupon || null,
    saveForLater: loadJSON(STORAGE_KEYS.saveForLater, []) || [],
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload
      const existing = state.items.find((i) => i.id === product.id)
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock || 99)
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: product.images[0],
          stock: product.stock,
          sku: product.sku,
          quantity,
        })
      }
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    increaseQty: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload)
      if (item && item.quantity < item.stock) item.quantity += 1
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    decreaseQty: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload)
      if (item && item.quantity > 1) item.quantity -= 1
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    setQty: (state, action) => {
      const { id, quantity } = action.payload
      const item = state.items.find((i) => i.id === id)
      if (item) item.quantity = Math.max(1, Math.min(quantity, item.stock))
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    applyCoupon: (state, action) => {
      state.coupon = action.payload
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    removeCoupon: (state) => {
      state.coupon = null
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
    },
    clearCart: (state) => {
      state.items = []
      state.coupon = null
      saveJSON(STORAGE_KEYS.cart, { items: [], coupon: null })
    },
    saveItemForLater: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload)
      if (!item) return
      state.items = state.items.filter((i) => i.id !== action.payload)
      if (!state.saveForLater.find((i) => i.id === item.id)) {
        state.saveForLater.push(item)
      }
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
      saveJSON(STORAGE_KEYS.saveForLater, state.saveForLater)
    },
    moveToCartFromSaved: (state, action) => {
      const item = state.saveForLater.find((i) => i.id === action.payload)
      if (!item) return
      state.saveForLater = state.saveForLater.filter((i) => i.id !== action.payload)
      const existing = state.items.find((i) => i.id === item.id)
      if (existing) existing.quantity += item.quantity
      else state.items.push(item)
      saveJSON(STORAGE_KEYS.cart, { items: state.items, coupon: state.coupon })
      saveJSON(STORAGE_KEYS.saveForLater, state.saveForLater)
    },
  },
})

export const {
  addToCart,
  removeFromCart,
  increaseQty,
  decreaseQty,
  setQty,
  applyCoupon,
  removeCoupon,
  clearCart,
  saveItemForLater,
  moveToCartFromSaved,
} = cartSlice.actions

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0)

export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)

export default cartSlice.reducer
