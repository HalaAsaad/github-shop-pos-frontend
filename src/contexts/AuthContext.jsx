import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        // Decode mock JWT (base64 encoded JSON)
        const decoded = JSON.parse(atob(token));
        setUser(decoded);
        authService.setToken(token);
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (emailOrPhone, password) => {
    const response = await authService.login(emailOrPhone, password);
    const { token } = response;

    // Decode the mock token to get user data
    const decoded = JSON.parse(atob(token));
    const userData = {
      id: decoded.id,
      email: decoded.email,
      phoneNumber: decoded.phoneNumber,
      name: decoded.name || emailOrPhone,
      role: decoded.role,
      shopId: decoded.shopId,
    };

    setUser(userData);
    localStorage.setItem('token', token);
    authService.setToken(token);
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    authService.setToken(null);
  };

  const register = async (userData) => {
    const response = await authService.register(userData);
    return response;
  };

  const hasRole = (roles) => {
    if (!user) return false;
    const userRole = user.role;
    if (Array.isArray(roles)) {
      return roles.includes(userRole);
    }
    return userRole === roles;
  };

  const isAdmin = () => hasRole('ADMIN');
  const isOwner = () => hasRole('OWNER');
  const isEmployee = () => hasRole('EMPLOYEE');

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    hasRole,
    isAdmin,
    isOwner,
    isEmployee,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
