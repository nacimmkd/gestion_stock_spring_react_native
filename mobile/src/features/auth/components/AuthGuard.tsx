import type { ReactNode } from "react";
import LoadingState from "../../../shared/components/LoadingState";
import { useAuth } from "../context/AuthContext";
import LoginScreen from "../../../screens/LoginScreen";

type Props = {
    children: ReactNode;
};

export default function AuthGuard({ children }: Props) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <LoadingState />;
    }

    if (!isAuthenticated) {
        return <LoginScreen />;
    }

    return <>{children}</>;
}
