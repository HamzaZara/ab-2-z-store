import axios from 'axios'
import { settingsDb, productDb, reviewDb } from './supabase'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export const productService = {
  getAll: () => productDb.getAllActive(),
  getBySlug: (slug) => productDb.getBySlug(slug),
  getReviews: (productId) => reviewDb.listForProduct(productId),
}

export const categoryService = {
  getAll: () => productDb.listCategories(),
  getBySlug: (slug) => productDb.getCategoryBySlug(slug),
}

export const couponService = {
  validate: (code, subtotal) => settingsDb.validateCoupon(code, subtotal),
}

export default api
