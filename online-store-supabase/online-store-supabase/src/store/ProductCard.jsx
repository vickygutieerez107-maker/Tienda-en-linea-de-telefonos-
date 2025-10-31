import { ShoppingCart, Star, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'
import { useState } from 'react'

export default function ProductCard({ product }) {
  const { addToCart } = useCartStore()
  const { user } = useAuthStore()
  const [isAdding, setIsAdding] = useState(false)
  
  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!user) {
      alert('Debes iniciar sesión para agregar productos al carrito')
      return
    }
    
    setIsAdding(true)
    try {
      await addToCart(product.id, 1)
    } catch (error) {
      console.error('Error adding to cart:', error)
      alert('Error al agregar al carrito')
    } finally {
      setIsAdding(false)
    }
  }
  
  return (
    <div className="card overflow-hidden group">
      <Link to={`/products/${product.id}`}>
        <div className="relative h-64 overflow-hidden bg-gray-100">
          <img
            src={product.image_url || 'https://via.placeholder.com/400x600?text=Perfume'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
          {product.is_featured && (
            <div className="absolute top-3 left-3 bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              ⭐ Destacado
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Agotado</span>
            </div>
          )}
          <button className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-md hover:bg-perfume-50 transition-colors">
            <Heart size={18} className="text-perfume-600" />
          </button>
        </div>
      </Link>
      
      <div className="p-4">
        <Link to={`/products/${product.id}`}>
          <p className="text-sm text-gray-500 mb-1">{product.brand?.name}</p>
          <h3 className="font-serif text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center space-x-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={14}
              className={i < Math.round(product.rating_average || 0) 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
              }
            />
          ))}
          <span className="text-xs text-gray-500 ml-1">
            ({product.rating_count || 0})
          </span>
        </div>
        
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-500">{product.size_ml}ml</p>
            <p className="text-2xl font-bold text-perfume-700">
              ${product.price.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">{product.concentration}</p>
            <p className="text-xs text-gray-600 font-medium">{product.gender}</p>
          </div>
        </div>
        
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0 || isAdding}
          className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <ShoppingCart size={18} />
          <span>{isAdding ? 'Agregando...' : 'Agregar al carrito'}</span>
        </button>
      </div>
    </div>
  )
}