import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useProductsStore = create((set, get) => ({
  products: [],
  brands: [],
  categories: [],
  fragranceFamilies: [],
  loading: false,
  filters: {
    search: '',
    brandId: null,
    categoryId: null,
    familyId: null,
    gender: null,
    minPrice: null,
    maxPrice: null,
    sortBy: 'created_at',
    sortOrder: 'desc'
  },
  
  fetchProducts: async () => {
    set({ loading: true })
    try {
      const { filters } = get()
      let query = supabase
        .from('products')
        .select(`
          *,
          brand:brands(id, name, logo_url),
          category:categories(id, name),
          fragrance_family:fragrance_families(id, name)
        `)
        .eq('is_active', true)
      
      // Aplicar filtros
      if (filters.search) {
        query = query.ilike('name', `%${filters.search}%`)
      }
      if (filters.brandId) {
        query = query.eq('brand_id', filters.brandId)
      }
      if (filters.categoryId) {
        query = query.eq('category_id', filters.categoryId)
      }
      if (filters.familyId) {
        query = query.eq('fragrance_family_id', filters.familyId)
      }
      if (filters.gender) {
        query = query.eq('gender', filters.gender)
      }
      if (filters.minPrice) {
        query = query.gte('price', filters.minPrice)
      }
      if (filters.maxPrice) {
        query = query.lte('price', filters.maxPrice)
      }
      
      // Ordenar
      query = query.order(filters.sortBy, { ascending: filters.sortOrder === 'asc' })
      
      const { data, error } = await query
      
      if (error) throw error
      set({ products: data || [] })
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      set({ loading: false })
    }
  },
  
  fetchProductById: async (id) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          brand:brands(id, name, description, logo_url),
          category:categories(id, name, description),
          fragrance_family:fragrance_families(id, name, description),
          reviews(
            id,
            rating,
            title,
            comment,
            longevity,
            sillage,
            created_at,
            profile:profiles(full_name)
          )
        `)
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error fetching product:', error)
      throw error
    }
  },
  
  fetchBrands: async () => {
    try {
      const { data, error } = await supabase
        .from('brands')
        .select('*')
        .eq('is_active', true)
        .order('name')
      
      if (error) throw error
      set({ brands: data || [] })
    } catch (error) {
      console.error('Error fetching brands:', error)
    }
  },
  
  fetchCategories: async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('name')
      
      if (error) throw error
      set({ categories: data || [] })
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  },
  
  fetchFragranceFamilies: async () => {
    try {
      const { data, error } = await supabase
        .from('fragrance_families')
        .select('*')
        .eq('is_active', true)
        .order('name')
      
      if (error) throw error
      set({ fragranceFamilies: data || [] })
    } catch (error) {
      console.error('Error fetching fragrance families:', error)
    }
  },
  
  setFilters: (newFilters) => {
    set(state => ({
      filters: { ...state.filters, ...newFilters }
    }))
    get().fetchProducts()
  },
  
  resetFilters: () => {
    set({
      filters: {
        search: '',
        brandId: null,
        categoryId: null,
        familyId: null,
        gender: null,
        minPrice: null,
        maxPrice: null,
        sortBy: 'created_at',
        sortOrder: 'desc'
      }
    })
    get().fetchProducts()
  },
  
  // Funciones de administrador
  createProduct: async (productData) => {
    const { data, error } = await supabase
      .from('products')
      .insert(productData)
      .select()
      .single()
    
    if (error) throw error
    await get().fetchProducts()
    return data
  },
  
  updateProduct: async (id, updates) => {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    await get().fetchProducts()
    return data
  },
  
  deleteProduct: async (id) => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    await get().fetchProducts()
  }
}))