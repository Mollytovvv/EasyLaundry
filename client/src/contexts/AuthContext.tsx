
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  getCurrentUser,
  type AuthUser,
} from "../services/auth.service";

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    user: AuthUser,
    accessToken: string,
    rememberMe: boolean
  ) => void;
  updateUser: (user: AuthUser) => void;
  logout: () => void;
}

interface StoredAuth {
  user: AuthUser | null;
  accessToken: string | null;
  rememberMe: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

function clearStoredAuth(): void {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("authUser");

  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("authUser");
}

function getStoredAuth(): StoredAuth {
  try {
    const localToken = localStorage.getItem("accessToken");

    if (localToken) {
      const localUser = localStorage.getItem("authUser");

      return {
        accessToken: localToken,
        user: localUser
          ? (JSON.parse(localUser) as AuthUser)
          : null,
        rememberMe: true,
      };
    }

    const sessionToken = sessionStorage.getItem("accessToken");

    if (sessionToken) {
      const sessionUser = sessionStorage.getItem("authUser");

      return {
        accessToken: sessionToken,
        user: sessionUser
          ? (JSON.parse(sessionUser) as AuthUser)
          : null,
        rememberMe: false,
      };
    }
  } catch (error) {
    console.error("Failed to restore authentication:", error);
    clearStoredAuth();
  }

  return {
    user: null,
    accessToken: null,
    rememberMe: false,
  };
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [auth, setAuth] = useState<StoredAuth>({
    user: null,
    accessToken: null,
    rememberMe: false,
  });

  const [isLoading, setIsLoading] = useState(true);

  const validationRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    const validateSession = async () => {
      const storedAuth = getStoredAuth();

      if (!storedAuth.accessToken) {
        if (isMounted) {
          setAuth(storedAuth);
          setIsLoading(false);
        }

        return;
      }

      const validationId = ++validationRef.current;

      try {
        const response = await getCurrentUser();

        if (
          !isMounted ||
          validationId !== validationRef.current
        ) {
          return;
        }

        if (!response.success || !response.data?.user) {
          throw new Error("Unable to validate the current session.");
        }

        const currentUser = response.data.user;

        const storage = storedAuth.rememberMe
          ? localStorage
          : sessionStorage;

        storage.setItem(
          "authUser",
          JSON.stringify(currentUser)
        );

        setAuth({
          user: currentUser,
          accessToken: storedAuth.accessToken,
          rememberMe: storedAuth.rememberMe,
        });
      } catch (error) {
        console.error("Session validation failed:", error);

        if (
          !isMounted ||
          validationId !== validationRef.current
        ) {
          return;
        }

        clearStoredAuth();

        setAuth({
          user: null,
          accessToken: null,
          rememberMe: false,
        });
      } finally {
        if (
          isMounted &&
          validationId === validationRef.current
        ) {
          setIsLoading(false);
        }
      }
    };

    void validateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(
    (
      user: AuthUser,
      accessToken: string,
      rememberMe: boolean
    ) => {
      validationRef.current += 1;

      clearStoredAuth();

      const storage = rememberMe
        ? localStorage
        : sessionStorage;

      storage.setItem("accessToken", accessToken);
      storage.setItem("authUser", JSON.stringify(user));

      setAuth({
        user,
        accessToken,
        rememberMe,
      });

      setIsLoading(false);
    },
    []
  );

  const updateUser = useCallback((user: AuthUser) => {
    setAuth((currentAuth) => {
      if (!currentAuth.accessToken) {
        return currentAuth;
      }

      const storage = currentAuth.rememberMe
        ? localStorage
        : sessionStorage;

      storage.setItem("authUser", JSON.stringify(user));

      return {
        ...currentAuth,
        user,
      };
    });
  }, []);

  const logout = useCallback(() => {
    validationRef.current += 1;

    clearStoredAuth();

    setAuth({
      user: null,
      accessToken: null,
      rememberMe: false,
    });

    setIsLoading(false);
  }, []);

  const value = useMemo(
    () => ({
      user: auth.user,
      accessToken: auth.accessToken,
      isAuthenticated: Boolean(
        auth.user && auth.accessToken
      ),
      isLoading,
      login,
      updateUser,
      logout,
    }),
    [auth, isLoading, login, updateUser, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider."
    );
  }

  return context;
}
