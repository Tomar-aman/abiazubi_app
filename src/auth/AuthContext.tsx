import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ApiError,
  setClientAuthToken,
  setUnauthorizedHandler,
} from '../api/client';
import { fetchMe, loginEmployer } from '../api/employer';
import type { AuthUser } from '../api/types';
import {
  clearSecureToken,
  loadSecureToken,
  saveSecureToken,
} from '../store/storage';

export class NotAllowedInAppError extends Error {
  constructor() {
    super('NOT_ALLOWED_IN_APP');
    this.name = 'NotAllowedInAppError';
  }
}

interface AuthContextValue {
  hydrating: boolean;
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
    stayLoggedIn: boolean,
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateToken: (newToken: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  registerUnauthorizedListener: (cb: (() => void) | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [hydrating, setHydrating] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const persistTokenRef = useRef(false);
  const unauthorizedCallbackRef = useRef<(() => void) | null>(null);

  const clearSession = useCallback(async () => {
    persistTokenRef.current = false;
    setClientAuthToken(null);
    setToken(null);
    setUser(null);
    queryClient.removeQueries({ queryKey: ['employer'] });
    await clearSecureToken();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession().then(() => {
        unauthorizedCallbackRef.current?.();
      });
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadSecureToken();
      if (!saved) {
        if (active) {
          setHydrating(false);
        }
        return;
      }

      setClientAuthToken(saved);
      try {
        const me = await fetchMe();
        if (!active) {
          return;
        }
        if (me.role !== 'company') {
          await clearSession();
        } else {
          persistTokenRef.current = true;
          setToken(saved);
          setUser(me);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          await clearSession();
        } else {
          // Network/server error: keep the saved token so the next launch can retry.
          setClientAuthToken(null);
        }
      } finally {
        if (active) {
          setHydrating(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (email: string, password: string, stayLoggedIn: boolean) => {
      const res = await loginEmployer(email.trim(), password);
      if (res.user.role !== 'company') {
        throw new NotAllowedInAppError();
      }
      persistTokenRef.current = stayLoggedIn;
      setClientAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);

      if (stayLoggedIn) {
        await saveSecureToken(res.token);
      } else {
        await clearSecureToken();
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    await clearSession();
  }, [clearSession]);

  const updateToken = useCallback(async (newToken: string) => {
    setClientAuthToken(newToken);
    setToken(newToken);
    if (persistTokenRef.current) {
      await saveSecureToken(newToken);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await fetchMe();
    setUser(me);
  }, []);

  const registerUnauthorizedListener = useCallback(
    (cb: (() => void) | null) => {
      unauthorizedCallbackRef.current = cb;
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        hydrating,
        token,
        user,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
        updateToken,
        refreshUser,
        registerUnauthorizedListener,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
