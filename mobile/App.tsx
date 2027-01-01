import { SafeAreaProvider } from "react-native-safe-area-context";
import { Navigation } from "./src/navigation";
import OutOfStockAlert from "./src/features/products/components/OutOfStockAlert";
import { AuthProvider } from "./src/features/auth/context/AuthContext";
import AuthGuard from "./src/features/auth/components/AuthGuard";

export default function App() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <AuthGuard>
                    <Navigation />
                    <OutOfStockAlert />
                </AuthGuard>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
