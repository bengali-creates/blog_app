import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Handle token persistence
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
      setUser(null);
    }
  }, [token]);

  const login = (userData, authToken) => {
    if (userData) {
      console.log('Login Data:', { userData });
      // Ensure we store the ID as a string
      const normalizedUser = {
        ...userData,
        id: userData.id ? userData.id.toString() : null
      };
      console.log('Normalized User:', { normalizedUser });
      setUser(normalizedUser);
      setToken(authToken);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (token) {
          console.log('Initializing auth with token');
          const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          const data = await response.json();
          
          if (response.ok && data.user) {
            console.log('Received user data:', data.user);
            const normalizedUser = {
              ...data.user,
              id: data.user.id.toString()
            };
            console.log('Setting normalized user:', normalizedUser);
            setUser(normalizedUser);
          } else {
            console.error('Failed to get profile:', data);
            logout();
          }
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};