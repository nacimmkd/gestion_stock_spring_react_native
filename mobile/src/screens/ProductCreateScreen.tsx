import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Button from "../shared/components/Button";
import Dialog from "../shared/components/Dialog";
import ProductForm from "../features/products/components/ProductFrom";
import { createProduct } from "../features/products/api";
import { schema } from "../features/products/schema";
import {
    EMPTY_PRODUCT_FORM,
    toFormErrors,
    type ProductFormErrors,
    type ProductFormValues,
} from "../features/products/form";

export default function ProductCreateScreen() {
    const navigation = useNavigation();

    const [values, setValues] = useState(EMPTY_PRODUCT_FORM);
    const [errors, setErrors] = useState<ProductFormErrors>({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    function handleChange<K extends keyof ProductFormValues>(
        field: K,
        value: ProductFormValues[K],
    ): void {
        setValues((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
    }

    async function handleSubmit(): Promise<void> {
        const result = schema.safeParse(values);

        if (!result.success) {
            setErrors(toFormErrors(result.error));
            return;
        }

        setErrors({});
        setSaving(true);
        try {
            const product = await createProduct(result.data);

            setValues(EMPTY_PRODUCT_FORM);
            if (product.id) {
                navigation.navigate("ProductDetails", { productId: product.id });
            }
        } catch (error: any) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.title}>Nouveau produit</Text>

            <ProductForm values={values} errors={errors} onChange={handleChange} />

            <Button label="Enregistrer" onPress={handleSubmit} loading={saving} />

            <Dialog
                visible={message !== null}
                title="Erreur"
                message={message ?? ""}
                onConfirm={() => setMessage(null)}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
    },
    content: {
        padding: 16,
        gap: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
    },
});