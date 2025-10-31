import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, Search, Menu, X, LogOut, Package } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import { useState } from 'react'

export default function Navbar() {
  const { user, profile, signOut } = useAuthStore()
  const { getItemCount } = useCartStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  
  const cartItemCount = getItemCount()
  
  const handleSignOut = async () => {
    await signOut()
    navigate('/')
    setUserMenuOpen(false)
  }
  
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-perfume-500 to-perfume-700 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">🌸</span>
            </div>
            <span className="font-serif text-2xl font-bold text-perfume-700">
              Essence
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/products" className="text-gray-700 hover:text-perfume-600 transition-colors">
              Perfumes
            </Link>
            <Link to="/brands" className="text-gray-700 hover:text-perfume-600 transition-colors">
              Marcas
            </Link>
            <Link to="/collections" className="text-gray-700 hover:text-perfume-600 transition-colors">
              Colecciones
            </Link>
          </div>
          
          {/* Icons */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/products')}
              className="text-gray-700 hover:text-perfume-600"
              aria-label="Buscar"
            >
              <Search size={22} />
            </button>
            
            {user ? (
              <>
                <Link 
                  to="/cart" 
                  className="text-gray-700 hover:text-perfume-600 relative"
                  aria-label="Carrito"
                >
                  <ShoppingCart size={22} />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-perfume-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
                
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="text-gray-700 hover:text-perfume-600 flex items-center space-x-1"
                  >
                    <User size={22} />
                    {profile?.role === 'admin' && (
                      <span className="hidden md:inline text-xs bg-gold-500 text-white px-2 py-0.5 rounded">
                        Admin
                      </span>
                    )}
                  </button>
                  
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Mi Perfil
                      </Link>
                      <Link
                        to="/orders"
                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <div className="flex items-center space-x-2">
                          <Package size={16} />
                          <span>Mis Pedidos</span>
                        </div>
                      </Link>
                      {profile?.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-gold-600 hover:bg-gold-50 font-medium"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Panel Admin
                        </Link>
                      )}
                      <hr className="my-2" />
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 flex items-center space-x-2"
                      >
                        <LogOut size={16} />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="btn-primary">
                Iniciar Sesión
              </Link>
            )}
            
            {/* Mobile menu button */}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <Link
              to="/products"
              className="block py-2 text-gray-700 hover:text-perfume-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Perfumes
            </Link>
            <Link
              to="/brands"
              className="block py-2 text-gray-700 hover:text-perfume-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Marcas
            </Link>
            <Link
              to="/collections"
              className="block py-2 text-gray-700 hover:text-perfume-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Colecciones
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}