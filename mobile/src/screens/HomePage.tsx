import { useEffect, useRef, useState } from "react";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import BarcodeScanner from "./BarcodeScanner";
import Dialog from "../shared/components/Dialog";
import { getProductByBarcode } from "../features/products/api";

type ScanError = {
    title: string;
    message: string;
};

export default function HomePage() {
    const navigation = useNavigation();
    const isFocused = useIsFocused();

    const [loading, setLoading] = useState(false);
    const [locked, setLocked] = useState(false);
    const [error, setError] = useState<ScanError | null>(null);
    const handlingRef = useRef(false);

    useEffect(() => {
        if (isFocused) {
            handlingRef.current = false;
            setLocked(false);
            setError(null);
        }
    }, [isFocused]);

    async function handleBarcodeScanned(code: string): Promise<void> {
        if (handlingRef.current) return;
        handlingRef.current = true;
        setLocked(true);
        setLoading(true);

        try {
            const product = await getProductByBarcode(code);
            if (!product?.id) {
                setError({
                    title: "Produit introuvable",
                    message: `Aucun produit trouvé pour le code-barres « ${code} ».`,
                });
                return;
            }
            navigation.navigate("ProductDetails", { productId: product.id });
        } catch (err: any) {
            setError({
                title: "Erreur",
                message: err?.message ?? "Une erreur est survenue.",
            });
        } finally {
            setLoading(false);
        }
    }

    function handleDismissError(): void {
        setError(null);
        handlingRef.current = false;
        setLocked(false);
    }

    return (
        <>
            <BarcodeScanner
                active={isFocused}
                paused={locked}
                loading={loading}
                onBarcodeScanned={handleBarcodeScanned}
            />

            <Dialog
                visible={error !== null}
                title={error?.title ?? ""}
                message={error?.message}
                confirmLabel="Scanner à nouveau"
                onConfirm={handleDismissError}
            />
        </>
    );
}
