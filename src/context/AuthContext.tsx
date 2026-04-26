import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCompletedSetup: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => Promise<void>;
  completeSetup: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const AUTH_USER_KEY = '@auth_user';
const AUTH_SETUP_KEY = '@auth_setup_complete';

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedSetup, setHasCompletedSetup] = useState(false);

  // Load auth state from storage on mount
  useEffect(() => {
    loadAuthState();
  }, []);

  // Save user to storage whenever it changes
  useEffect(() => {
    if (user) {
      AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    }
  }, [user]);

  const loadAuthState = async () => {
    try {
      setIsLoading(true);
      const savedUser = await AsyncStorage.getItem(AUTH_USER_KEY);
      const setupComplete = await AsyncStorage.getItem(AUTH_SETUP_KEY);

      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        // Revive date
        if (parsedUser.createdAt) {
          parsedUser.createdAt = new Date(parsedUser.createdAt);
        }
        setUser(parsedUser);
        setIsAuthenticated(true);
      }

      setHasCompletedSetup(setupComplete === 'true');
    } catch (error) {
      console.error('Error loading auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // For demo purposes, we'll simulate authentication
      // In production, this would call an API
      await new Promise(resolve => setTimeout(resolve, 500));

      // Check if user exists in storage (demo behavior)
      const savedUser = await AsyncStorage.getItem(AUTH_USER_KEY);
      
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser.email.toLowerCase() === email.toLowerCase()) {
          setUser(parsedUser);
          setIsAuthenticated(true);
          return true;
        }
      }

      // For demo, accept any login if we have a stored user with matching email
      // Or create a demo user if none exists
      if (!savedUser) {
        // Create a demo user for first login
        const newUser: User = {
          id: Date.now().toString(),
          email: email.toLowerCase(),
          name: email.split('@')[0],
          familyId: '',
          memberId: '',
          createdAt: new Date(),
        };
        setUser(newUser);
        setIsAuthenticated(true);
        await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // Check if user already exists
      const savedUser = await AsyncStorage.getItem(AUTH_USER_KEY);
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser.email.toLowerCase() === email.toLowerCase()) {
          return false; // User already exists
        }
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        email: email.toLowerCase(),
        name,
        familyId: '',
        memberId: '',
        createdAt: new Date(),
      };

      setUser(newUser);
      setIsAuthenticated(true);
      await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
      
      // Reset setup state for new users
      setHasCompletedSetup(false);
      await AsyncStorage.removeItem(AUTH_SETUP_KEY);

      return true;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      setIsAuthenticated(false);
      setHasCompletedSetup(false);
      await AsyncStorage.removeItem(AUTH_USER_KEY);
      await AsyncStorage.removeItem(AUTH_SETUP_KEY);
      // Note: We don't clear family data to allow re-login to same family
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const completeSetup = async () => {
    try {
      setHasCompletedSetup(true);
      await AsyncStorage.setItem(AUTH_SETUP_KEY, 'true');
    } catch (error) {
      console.error('Complete setup error:', error);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    try {
      if (user) {
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Update user error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        hasCompletedSetup,
        login,
        signup,
        logout,
        completeSetup,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
