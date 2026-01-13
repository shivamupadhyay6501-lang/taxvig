"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface AuthContextType {
  user: {
    id: string;
    email: string;
    name: string | null;
  } | null;
  isLoaded: boolean;
  isSignedIn: boolean;
  loading: boolean; // Add loading property
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoaded: false,
  isSignedIn: false,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [authState, setAuthState] = useState<AuthContextType>({
    user: null,
    isLoaded: false,
    isSignedIn: false,
    loading: true,
  });

  useEffect(() => {
    const loading = status === "loading";
    setAuthState({
      user: session?.user
        ? {
            id: session.user.id!,
            email: session.user.email!,
            name: session.user.name || null,
          }
        : null,
      isLoaded: !loading,
      isSignedIn: !!session?.user,
      loading,
    });
  }, [session, status]);

  return <AuthContext.Provider value={authState}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
