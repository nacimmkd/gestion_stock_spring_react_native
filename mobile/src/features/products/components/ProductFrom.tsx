import { useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import TextField from "../../../shared/components/TextField";
import OptionPicker from "../../../shared/components/OptionPicker";
import { useFetch } from "../../../shared/hooks/useFetch";
import { getCategory } from "../../categories/api";
import BarcodeScanner from "../../../screens/BarcodeScanner";
import type { ProductFormErrors, ProductFormValues } from "../form";

type Props = {
    values: ProductFormValues;
    errors: ProductFormErrors;
    onChange: <K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) => void;
    withQuantity?: boolean;
};

export default function ProductForm({ values, errors, onChange, withQuantity = true }: Props) {
    const categories = useFetch(getCategory);
    const [scannerVisible, setScannerVisible] = useState(false);

    const categoryOptions = (categories.data ?? [])
        .filter((category) => category.id)
        .map((category) => ({
            label: category.name ?? "",
            value: category.id as string,
        }));

    function handleBarcodeScanned(code: string): void {
        onChange("barcode", code);
        setScannerVisible(false);
    }

    return (
        <>
            <View style={styles.card}>
                <TextField
                    label="Nom"
                    value={values.name}
                    onChangeText={(text) => onChange("name", text)}
                    placeholder="iPhone 15"
                    error={errors.name}
                />
                <TextField
                    label="Référence"
                    value={values.reference}
                    onChangeText={(text) => onChange("reference", text)}
                    placeholder="TEL-001"
                    autoCapitalize="characters"
                    error={errors.reference}
                />
                <View style={styles.barcodeRow}>
                    <View style={styles.flex}>
                        <TextField
                            label="Code-barres (optionnel)"
                            value={values.barcode}
                            onChangeText={(text) => onChange("barcode", text)}
                            placeholder="3760000000001"
                            autoCapitalize="none"
                            error={errors.barcode}
                        />
                    </View>
                    <Pressable
                        style={({ pressed }) => [styles.scanButton, pressed && styles.scanButtonPressed]}
                        onPress={() => setScannerVisible(true)}
                        accessibilityLabel="Scanner un code-barres"
                    >
                        <Feather name="camera" size={20} color="#374151" />
                    </Pressable>
                </View>
                <OptionPicker
                    label="Catégorie"
                    placeholder={categories.loading ? "Chargement..." : "Choisir une catégorie"}
                    options={categoryOptions}
                    value={values.categoryId}
                    onChange={(id) => onChange("categoryId", id)}
                    error={errors.categoryId}
                />
            </View>

            <View style={[styles.card, styles.row]}>
                {withQuantity ? (
                    <View style={styles.flex}>
                        <TextField
                            label="Quantité"
                            value={values.quantity}
                            onChangeText={(text) => onChange("quantity", text)}
                            placeholder="0"
                            keyboardType="number-pad"
                            error={errors.quantity}
                        />
                    </View>
                ) : null}
                <View style={styles.flex}>
                    <TextField
                        label="Seuil d'alerte"
                        value={values.alertThreshold}
                        onChangeText={(text) => onChange("alertThreshold", text)}
                        placeholder="0"
                        keyboardType="number-pad"
                        error={errors.alertThreshold}
                    />
                </View>
            </View>

            <View style={styles.card}>
                <TextField
                    label="Description (optionnelle)"
                    value={values.description}
                    onChangeText={(text) => onChange("description", text)}
                    placeholder="Quelques mots sur le produit"
                    multiline
                    error={errors.description}
                />
            </View>

            <Modal
                visible={scannerVisible}
                animationType="slide"
                onRequestClose={() => setScannerVisible(false)}
            >
                <View style={styles.scannerModal}>
                    <BarcodeScanner
                        active={scannerVisible}
                        onBarcodeScanned={handleBarcodeScanned}
                    />
                    <Pressable
                        style={styles.closeButton}
                        onPress={() => setScannerVisible(false)}
                        accessibilityLabel="Fermer le scanner"
                    >
                        <Feather name="x" size={22} color="#FFFFFF" />
                    </Pressable>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 16,
        gap: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
    },
    row: {
        flexDirection: "row",
        gap: 12,
    },
    barcodeRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
    },
    scanButton: {
        width: 48,
        height: 48,
        marginTop: 26,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#F9FAFB",
        alignItems: "center",
        justifyContent: "center",
    },
    scanButtonPressed: {
        backgroundColor: "#E5E7EB",
    },
    scannerModal: {
        flex: 1,
        backgroundColor: "#000000",
    },
    closeButton: {
        position: "absolute",
        top: 52,
        right: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "rgba(17, 24, 39, 0.78)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.16)",
        alignItems: "center",
        justifyContent: "center",
    },
    flex: {
        flex: 1,
    },
});
