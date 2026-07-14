import { createSlice } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../../constants'
import { loadJSON, saveJSON } from '../../utils/storage'

const recentSlice = createSlice({
  name: 'recent',
  initialState: {
    items: loadJSON(STORAGE_KEYS.recentlyViewed, []) || [],
  },
  reducers: {
    addRecent: (state, action) => {
      const product = action.payload
      state.items = [
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: product.images[0],
        },
        ...state.items.filter((i) => i.id !== product.id),
      ].slice(0, 10)
      saveJSON(STORAGE_KEYS.recentlyViewed, state.items)
    },
  },
})

export const { addRecent } = recentSlice.actions
export default recentSlice.reducer
