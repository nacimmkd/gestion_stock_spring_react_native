import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { setUnauthorizedHandler } from "../../../shared/api/client";
import type { AuthenticatedUser } from "../../../shared/api/types";
import { authService } from "../service";

type AuthContextValue = {
    user: AuthenticatedUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    loginAsGuest: () => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthenticatedUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
        });

        let active = true;

        authService
            .restoreSession()
            .then((restoredUser) => {
                if (active) {
                    setUser(restoredUser);
                }
            })
            .finally(() => {
                if (active) {
                    setIsLoading(false);
                }
            });

        return () => {
            active = false;
            setUnauthorizedHandler(null);
        };
    }, []);

    const loginAsGuest = useCallback(async () => {
        const authenticatedUser = await authService.loginAsGuest();
        setUser(authenticatedUser);
    }, []);

    const loginWithGoogle = useCallback(async () => {
        const authenticatedUser = await authService.loginWithGoogle();
        if (authenticatedUser) {
            setUser(authenticatedUser);
        }
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAuthenticated: user !== null,
            isLoading,
            loginAsGuest,
            loginWithGoogle,
            logout,
        }),
        [user, isLoading, loginAsGuest, loginWithGoogle, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider.");
    }
    return context;
}
