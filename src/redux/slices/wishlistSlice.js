import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: loadJSON(STORAGE_KEYS.wishlist, []) || [],
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload
      const exists = state.items.find((i) => i.id === product.id)
      if (exists) {
        state.items = state.items.filter((i) => i.id !== product.id)
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: product.images[0],
          stock: product.stock,
        })
      }
      saveJSON(STORAGE_KEYS.wishlist, state.items)
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
      saveJSON(STORAGE_KEYS.wishlist, state.items)
    },
    clearWishlist: (state) => {
      state.items = []
      saveJSON(STORAGE_KEYS.wishlist, [])
    },
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export const selectWishlistCount = (state) => state.wishlist.items.length
export const selectIsInWishlist = (id) => (state) =>
  state.wishlist.items.some((i) => i.id === id)

export default wishlistSlice.reducer
