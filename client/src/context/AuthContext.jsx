import React, { createContext, useState, useEffect } from 'react';
import API from '../api/axios.js';

export const AuthContext = createContext();

// Default Pre-populated Demo Users
const DEFAULT_USERS = [
  {
    id: 'u-1',
    name: 'Admin User',
    email: 'admin@shopez.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'u-2',
    name: 'Jane Doe',
    email: 'user@shopez.com',
    password: 'user123',
    role: 'user',
  }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [error, setError] = useState(null);

  // Initialize demo users in LocalStorage if not present
  useEffect(() => {
    if (!localStorage.getItem('shopez_demo_users')) {
      localStorage.setItem('shopez_demo_users', JSON.stringify(DEFAULT_USERS));
    }
  }, []);

  // Check for stored token and user on mount
  useEffect(() => {
    const storedUserStr = localStorage.getItem('user');

    if (storedUserStr) {
      try {
        const parsedUser = JSON.parse(storedUserStr);
        if (parsedUser && parsedUser.token) {
          setToken(parsedUser.token);
          setUser(parsedUser);
          
          if (parsedUser.isDemo) {
            setIsDemoMode(true);
          }
        }
      } catch (e) {
        console.error("Error reading stored user:", e);
      }
    }
    setLoading(false);
  }, []);

  // Real backend or fallback login
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      // Try hitting the Express Backend first
      const response = await API.post('/auth/login', { email, password });
      
      const { token: receivedToken, user: receivedUser } = response.data;
      const userData = { ...receivedUser, token: receivedToken };
      setToken(receivedToken);
      setUser(userData);
      setIsDemoMode(false);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true, role: receivedUser.role, isDemo: false };
    } catch (err) {
      console.warn("Backend login failed or unreachable. Attempting Demo Mode fallback.", err);
      
      // FALLBACK TO DEMO MODE
      const demoUsers = JSON.parse(localStorage.getItem('shopez_demo_users')) || DEFAULT_USERS;
      const foundUser = demoUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (foundUser) {
        const dummyToken = `demo-token-${foundUser.role}-${Date.now()}`;
        const userData = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role,
          isDemo: true,
          token: dummyToken,
        };

        setToken(dummyToken);
        setUser(userData);
        setIsDemoMode(true);
        localStorage.setItem('user', JSON.stringify(userData));
        setLoading(false);
        return { success: true, role: foundUser.role, isDemo: true };
      } else {
        setLoading(false);
        const errMsg = err.response?.data?.message || 'Invalid email or password (Demo Mode: use admin@shopez.com / admin123 or user@shopez.com / user123)';
        setError(errMsg);
        throw new Error(errMsg);
      }
    }
  };

  // Real backend or fallback register
  const register = async (name, email, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await API.post('/auth/register', { name, email, password });
      const { token: receivedToken, user: receivedUser } = response.data;
      const userData = { ...receivedUser, token: receivedToken };
      setToken(receivedToken);
      setUser(userData);
      setIsDemoMode(false);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true, isDemo: false };
    } catch (err) {
      console.warn("Backend register failed or unreachable. Attempting Demo Mode fallback.", err);

      // FALLBACK TO DEMO MODE
      const demoUsers = JSON.parse(localStorage.getItem('shopez_demo_users')) || DEFAULT_USERS;
      const emailExists = demoUsers.some((u) => u.email.toLowerCase() === email.toLowerCase());

      if (emailExists) {
        setLoading(false);
        const existsMsg = "Email already registered in Demo Mode";
        setError(existsMsg);
        throw new Error(existsMsg);
      }

      const newUser = {
        id: `u-${Date.now()}`,
        name,
        email: email.toLowerCase(),
        password,
        role: 'user', // Default is customer
      };

      demoUsers.push(newUser);
      localStorage.setItem('shopez_demo_users', JSON.stringify(demoUsers));

      const dummyToken = `demo-token-user-${Date.now()}`;
      const userData = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isDemo: true,
        token: dummyToken,
      };

      setToken(dummyToken);
      setUser(userData);
      setIsDemoMode(true);
      localStorage.setItem('user', JSON.stringify(userData));
      setLoading(false);
      return { success: true, isDemo: true };
    }
  };

  // Logout method
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsDemoMode(false);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isDemoMode, error, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
