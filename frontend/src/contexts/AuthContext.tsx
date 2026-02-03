import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from "@/types/User";
import { Role } from "@/types/Role";


interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: Role) => boolean;
  updateUser: (updatedUser: User) => void;
}

interface AuthLoginResponse {
  token: string;
  type: string;
  email: string;
  name: string;
  role: Role;
  expiresIn: number;
}

type UIUser = User & {
  active: boolean;
  createdAt: string;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const updateUser = (updatedUser: User) => {
    setUser(prev => {
      if (!prev) return prev;

      if (prev.id !== updatedUser.id) {
        return prev;
      }

      return {
        ...prev,
        name: updatedUser.name
      };
    });

    // manter username sincronizado (opcional)
    if (user?.id === updatedUser.id) {
        localStorage.setItem("name", updatedUser.name);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        return false;
      }

      const data: AuthLoginResponse = await response.json();

      const loggedUser: User = {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        token: data.token,
        expiresIn: data.expiresIn,
      };

      setUser(loggedUser);

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("name", data.name);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user_id", data.id);

      return true;
    } catch (error) {
      console.error("Erro no login:", error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
  };


  const hasRole = (role: Role) => {
    return user?.role === role;
  };

  return (
      <AuthContext.Provider
          value={{
            user,
            login,
            logout,
            isAuthenticated: !!user,
            hasRole,
            updateUser
          }}
      >
        {children}
      </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}