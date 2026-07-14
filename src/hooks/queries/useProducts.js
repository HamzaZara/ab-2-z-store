import { useQuery } from '@tanstack/react-query'
import { productDb } from '../../services/supabase'

export function useProducts(filters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productDb.getAllActive(),
    staleTime: 60_000,
  })
}

export function useProduct(slug) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => productDb.getBySlug(slug),
    enabled: Boolean(slug),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => productDb.listCategories(),
    staleTime: 120_000,
  })
}

export function useSearchSuggestions(query) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => productDb.searchSuggestions(query),
    enabled: Boolean(query?.trim()),
    staleTime: 30_000,
  })
}
