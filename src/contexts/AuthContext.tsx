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
        username: updatedUser.username
      };
    });

    // manter username sincronizado (opcional)
    if (user?.id === updatedUser.id) {
      localStorage.setItem("username", updatedUser.username);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();

      // Map backend response fields to frontend User interface
      const mappedUser: User = {
        id: data.id,
        username: data.name || data.username || '',
        email: data.email,
        password: '',
        ativo: true,
        role: data.role as Role,
      };

      setUser(mappedUser);
      localStorage.setItem("username", mappedUser.username);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user_id", String(data.id));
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