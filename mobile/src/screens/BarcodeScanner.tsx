import { ActivityIndicator, Linking, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import { Feather } from "@expo/vector-icons";
import Button from "../shared/components/Button";
import LoadingState from "../shared/components/LoadingState";

const FRAME_WIDTH = 270;
const FRAME_HEIGHT = 170;
const CORNER_SIZE = 28;
const CORNER_THICKNESS = 4;
const CORNER_RADIUS = 16;

type Props = {
    onBarcodeScanned: (code: string) => void;
    active?: boolean;
    paused?: boolean;
    loading?: boolean;
};

export default function BarcodeScanner({
    onBarcodeScanned,
    active = true,
    paused = false,
    loading = false,
}: Props) {
    const [permission, requestPermission] = useCameraPermissions();

    if (!permission) {
        return <LoadingState />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.permissionScreen}>
                <View style={styles.permissionContent}>
                    <View style={styles.permissionIcon}>
                        <Feather name="camera" size={34} color="#374151" />
                    </View>

                    <Text style={styles.permissionTitle}>Accès à la caméra</Text>
                    <Text style={styles.permissionMessage}>
                        Autorisez l&apos;accès à la caméra pour scanner les codes-barres et
                        identifier rapidement vos produits.
                    </Text>
                </View>

                <View style={styles.permissionActions}>
                    <Button
                        label="Autoriser la caméra"
                        onPress={requestPermission}
                    />
                    {!permission.canAskAgain ? (
                        <Button
                            label="Ouvrir les paramètres"
                            variant="secondary"
                            onPress={() => Linking.openSettings()}
                        />
                    ) : null}
                </View>
            </View>
        );
    }

    const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
        if (paused || loading) return;
        const trimmed = data.trim();
        if (!trimmed) return;
        onBarcodeScanned(trimmed);
    };

    return (
        <View style={styles.container}>
            {active ? (
                <CameraView
                    style={StyleSheet.absoluteFill}
                    facing="back"
                    barcodeScannerSettings={{
                        barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "qr"],
                    }}
                    onBarcodeScanned={paused || loading ? undefined : handleBarcodeScanned}
                />
            ) : null}

            <View style={styles.overlay} pointerEvents="none">
                <View style={styles.maskTop} />

                <View style={styles.middleRow}>
                    <View style={styles.maskSide} />

                    <View style={styles.scanFrame}>
                        <View style={[styles.corner, styles.cornerTopLeft]} />
                        <View style={[styles.corner, styles.cornerTopRight]} />
                        <View style={[styles.corner, styles.cornerBottomLeft]} />
                        <View style={[styles.corner, styles.cornerBottomRight]} />
                        <View style={styles.scanLine} />
                    </View>

                    <View style={styles.maskSide} />
                </View>

                <View style={styles.maskBottom}>
                    <View style={styles.hintBadge}>
                        {loading ? (
                            <>
                                <ActivityIndicator size="small" color="#FFFFFF" />
                                <Text style={styles.hintText}>Recherche du produit...</Text>
                            </>
                        ) : (
                            <>
                                <Feather name="maximize" size={15} color="#FFFFFF" />
                                <Text style={styles.hintText}>
                                    Placez le code-barres dans le cadre
                                </Text>
                            </>
                        )}
                    </View>
                </View>
            </View>
        </View>
    );
}

const MASK_COLOR = "rgba(17, 24, 39, 0.62)";

const styles = StyleSheet.create({
    permissionScreen: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    permissionContent: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    permissionIcon: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
    },
    permissionTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111827",
        textAlign: "center",
    },
    permissionMessage: {
        fontSize: 15,
        lineHeight: 22,
        color: "#6B7280",
        textAlign: "center",
        maxWidth: 300,
    },
    permissionActions: {
        gap: 12,
    },
    container: {
        flex: 1,
        backgroundColor: "#000000",
    },
    overlay: {
        ...StyleSheet.absoluteFill,
    },
    maskTop: {
        flex: 1,
        backgroundColor: MASK_COLOR,
    },
    middleRow: {
        flexDirection: "row",
        height: FRAME_HEIGHT,
    },
    maskSide: {
        flex: 1,
        backgroundColor: MASK_COLOR,
    },
    scanFrame: {
        width: FRAME_WIDTH,
        height: FRAME_HEIGHT,
        borderRadius: CORNER_RADIUS,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.25)",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "transparent",
    },
    corner: {
        position: "absolute",
        width: CORNER_SIZE,
        height: CORNER_SIZE,
        borderColor: "#FFFFFF",
    },
    cornerTopLeft: {
        top: -1,
        left: -1,
        borderTopWidth: CORNER_THICKNESS,
        borderLeftWidth: CORNER_THICKNESS,
        borderTopLeftRadius: CORNER_RADIUS,
    },
    cornerTopRight: {
        top: -1,
        right: -1,
        borderTopWidth: CORNER_THICKNESS,
        borderRightWidth: CORNER_THICKNESS,
        borderTopRightRadius: CORNER_RADIUS,
    },
    cornerBottomLeft: {
        bottom: -1,
        left: -1,
        borderBottomWidth: CORNER_THICKNESS,
        borderLeftWidth: CORNER_THICKNESS,
        borderBottomLeftRadius: CORNER_RADIUS,
    },
    cornerBottomRight: {
        bottom: -1,
        right: -1,
        borderBottomWidth: CORNER_THICKNESS,
        borderRightWidth: CORNER_THICKNESS,
        borderBottomRightRadius: CORNER_RADIUS,
    },
    scanLine: {
        width: "84%",
        height: 2,
        borderRadius: 1,
        backgroundColor: "rgba(52, 211, 153, 0.85)",
    },
    maskBottom: {
        flex: 1,
        backgroundColor: MASK_COLOR,
        alignItems: "center",
        paddingTop: 28,
        paddingHorizontal: 24,
    },
    hintBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: "rgba(17, 24, 39, 0.78)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.16)",
    },
    hintText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "500",
    },
});
