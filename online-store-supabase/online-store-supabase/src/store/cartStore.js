import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useCartStore = create((set, get) => ({
  cart: null,
  items: [],
  loading: false,
  
  fetchCart: async (userId) => {
    if (!userId) return
    
    set({ loading: true })
    try {
      // Obtener o crear carrito
      let { data: cart, error: cartError } = await supabase
        .from('carts')
        .select('*')
        .eq('user_id', userId)
        .single()
      
      if (cartError && cartError.code === 'PGRST116') {
        // Crear carrito si no existe
        const { data: newCart } = await supabase
          .from('carts')
          .insert({ user_id: userId })
          .select()
          .single()
        cart = newCart
      }
      
      // Obtener items del carrito con detalles del producto
      const { data: items, error: itemsError } = await supabase
        .from('cart_items')
        .select(`
          *,
          product:products (
            id,
            name,
            price,
            image_url,
            stock,
            brand:brands(name)
          )
        `)
        .eq('cart_id', cart.id)
      
      if (itemsError) throw itemsError
      
      set({ cart, items: items || [] })
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      set({ loading: false })
    }
  },
  
  addToCart: async (productId, quantity = 1) => {
    const { cart } = get()
    if (!cart) throw new Error('No cart found')
    
    try {
      // Verificar si el producto ya está en el carrito
      const existingItem = get().items.find(item => item.product_id === productId)
      
      if (existingItem) {
        // Actualizar cantidad
        await get().updateQuantity(existingItem.id, existingItem.quantity + quantity)
      } else {
        // Agregar nuevo item
        const { error } = await supabase
          .from('cart_items')
          .insert({
            cart_id: cart.id,
            product_id: productId,
            quantity
          })
        
        if (error) throw error
        
        // Recargar carrito
        const { data: { user } } = await supabase.auth.getUser()
        await get().fetchCart(user.id)
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      throw error
    }
  },
  
  updateQuantity: async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      await get().removeFromCart(itemId)
      return
    }
    
    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', itemId)
      
      if (error) throw error
      
      // Actualizar estado local
      set(state => ({
        items: state.items.map(item =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      }))
    } catch (error) {
      console.error('Error updating quantity:', error)
      throw error
    }
  },
  
  removeFromCart: async (itemId) => {
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId)
      
      if (error) throw error
      
      // Actualizar estado local
      set(state => ({
        items: state.items.filter(item => item.id !== itemId)
      }))
    } catch (error) {
      console.error('Error removing from cart:', error)
      throw error
    }
  },
  
  clearCart: async () => {
    const { cart } = get()
    if (!cart) return
    
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', cart.id)
      
      if (error) throw error
      set({ items: [] })
    } catch (error) {
      console.error('Error clearing cart:', error)
      throw error
    }
  },
  
  getTotal: () => {
    const { items } = get()
    return items.reduce((sum, item) => {
      return sum + (item.product?.price || 0) * item.quantity
    }, 0)
  },
  
  getItemCount: () => {
    const { items } = get()
    return items.reduce((sum, item) => sum + item.quantity, 0)
  }
}))