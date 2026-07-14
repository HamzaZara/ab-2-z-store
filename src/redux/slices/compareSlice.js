import { createSlice } from '@reduxjs/toolkit'
import { MAX_COMPARE, STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const compareSlice = createSlice({
  name: 'compare',
  initialState: {
    items: loadJSON(STORAGE_KEYS.compare, []) || [],
    limitReached: false,
  },
  reducers: {
    toggleCompare: (state, action) => {
      const product = action.payload
      const exists = state.items.find((i) => i.id === product.id)
      state.limitReached = false
      if (exists) {
        state.items = state.items.filter((i) => i.id !== product.id)
      } else if (state.items.length >= MAX_COMPARE) {
        state.limitReached = true
        return
      } else {
        state.items.push(product)
      }
      saveJSON(STORAGE_KEYS.compare, state.items)
    },
    clearCompareLimitFlag: (state) => {
      state.limitReached = false
    },
    removeFromCompare: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
      saveJSON(STORAGE_KEYS.compare, state.items)
    },
    clearCompare: (state) => {
      state.items = []
      saveJSON(STORAGE_KEYS.compare, [])
    },
  },
})

export const { toggleCompare, removeFromCompare, clearCompare, clearCompareLimitFlag } =
  compareSlice.actions
export default compareSlice.reducer
