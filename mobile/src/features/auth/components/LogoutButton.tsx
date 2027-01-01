import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Dialog from "../../../shared/components/Dialog";
import { useAuth } from "../context/AuthContext";

export default function LogoutButton() {
    const { logout } = useAuth();
    const [confirmVisible, setConfirmVisible] = useState(false);

    const handleConfirmLogout = async () => {
        setConfirmVisible(false);
        await logout();
    };

    return (
        <>
            <Pressable
                onPress={() => setConfirmVisible(true)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Se déconnecter"
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.pressed,
                ]}
            >
                <Feather name="log-out" size={20} color="#374151" />
            </Pressable>

            <Dialog
                visible={confirmVisible}
                title="Déconnexion"
                message="Voulez-vous vraiment vous déconnecter ?"
                confirmLabel="Se déconnecter"
                cancelLabel="Annuler"
                destructive
                onConfirm={handleConfirmLogout}
                onCancel={() => setConfirmVisible(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        marginRight: 16,
        padding: 6,
        borderRadius: 8,
    },
    pressed: {
        opacity: 0.6,
    },
});
