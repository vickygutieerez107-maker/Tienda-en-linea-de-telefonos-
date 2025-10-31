import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  ReactNode 
} from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient'; // Asegúrate de que la ruta sea correcta

// 1. Definición de Tipos
interface AuthContextType {
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 2. Proveedor de Contexto
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // * Función para verificar el rol de administrador desde el JWT
  const checkAdminRole = (currentSession: Session | null): boolean => {
    if (!currentSession || !currentSession.access_token) return false;
    
    try {
      // Decodificar el payload del JWT para obtener los claims (donde debe estar el 'role')
      const payload = currentSession.access_token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      
      // La política RLS debe usar 'auth.jwt() ->> 'role' = 'admin''
      return decoded.role === 'admin';
    } catch (error) {
      console.error("Error decodificando JWT o el token no contiene el claim 'role'.", error);
      return false;
    }
  };

  const isAdmin = checkAdminRole(session);
  
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  useEffect(() => {
    // Escucha los cambios de estado de autenticación
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      }
    );

    // * Obtener la sesión inicial al cargar la aplicación
    const getInitialSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (!error) {
        setSession(session);
        setUser(session?.user ?? null);
      }
      setLoading(false);
    };

    getInitialSession();

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ session, user, isAdmin, loading, signOut: handleSignOut }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};