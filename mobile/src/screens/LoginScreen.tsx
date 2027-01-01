import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AntDesign } from "@expo/vector-icons";
import Button from "../shared/components/Button";
import ErrorDialog from "../shared/components/Error";
import Logo from "../shared/components/Logo";
import { useAuth } from "../features/auth/context/AuthContext";

type LoginProvider = "google" | "guest" | null;

export default function LoginScreen() {
    const { loginAsGuest, loginWithGoogle } = useAuth();
    const [loadingProvider, setLoadingProvider] = useState<LoginProvider>(null);
    const [error, setError] = useState<string | null>(null);

    const runLogin = async (provider: Exclude<LoginProvider, null>, action: () => Promise<void>) => {
        setError(null);
        setLoadingProvider(provider);

        try {
            await action();
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Impossible de se connecter. Réessaie plus tard.";
            setError(message);
        } finally {
            setLoadingProvider(null);
        }
    };

    const busy = loadingProvider !== null;

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Logo />
                    <Text style={styles.subtitle}>
                        Gérez votre inventaire et vos alertes de stock en temps réel.
                    </Text>
                </View>

                <View style={styles.actions}>
                    <Pressable
                        onPress={() => runLogin("google", loginWithGoogle)}
                        disabled={busy}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                            styles.googleButton,
                            busy && styles.inactive,
                            pressed && styles.pressed,
                        ]}
                    >
                        {loadingProvider === "google" ? (
                            <ActivityIndicator color="#111827" />
                        ) : (
                            <>
                                <AntDesign name="google" size={18} color="#111827" />
                                <Text style={styles.googleLabel}>Continuer avec Google</Text>
                            </>
                        )}
                    </Pressable>

                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>ou</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <Button
                        label="Continuer en tant qu'invité"
                        onPress={() => runLogin("guest", loginAsGuest)}
                        loading={loadingProvider === "guest"}
                        disabled={busy}
                    />
                </View>
            </View>

            <ErrorDialog error={error} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F3F4F6",
    },
    content: {
        flex: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        gap: 40,
    },
    header: {
        alignItems: "center",
        gap: 10,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
        marginTop: 8,
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        color: "#6B7280",
        textAlign: "center",
        maxWidth: 300,
    },
    actions: {
        gap: 16,
    },
    googleButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
    },
    googleLabel: {
        fontWeight: "600",
        color: "#111827",
    },
    inactive: {
        opacity: 0.5,
    },
    pressed: {
        opacity: 0.7,
    },
    divider: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: "#E5E7EB",
    },
    dividerText: {
        fontSize: 13,
        color: "#9CA3AF",
        fontWeight: "500",
    },
});
