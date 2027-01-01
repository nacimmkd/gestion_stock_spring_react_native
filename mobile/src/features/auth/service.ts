import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { BACKEND_URL } from "../../shared/api/client";
import type { AuthenticatedUser } from "../../shared/api/types";
import {
    getMeRequest,
    loginAsGuestRequest,
    logoutRequest,
    refreshTokensRequest,
} from "./api";
import {
    clearTokens,
    getAccessToken,
    getRefreshToken,
    saveTokens,
} from "./storage";

WebBrowser.maybeCompleteAuthSession();

function parseCallbackParams(url: string): Record<string, string> {
    const params: Record<string, string> = {};
    const parsed = Linking.parse(url);

    if (parsed.queryParams) {
        for (const [key, value] of Object.entries(parsed.queryParams)) {
            if (typeof value === "string") {
                params[key] = value;
            }
        }
    }

    const hashIndex = url.indexOf("#");
    if (hashIndex !== -1) {
        const hashParams = new URLSearchParams(url.slice(hashIndex + 1));
        hashParams.forEach((value, key) => {
            params[key] ??= value;
        });
    }

    return params;
}

export const authService = {
    async restoreSession(): Promise<AuthenticatedUser | null> {
        const [accessToken, refreshToken] = await Promise.all([
            getAccessToken(),
            getRefreshToken(),
        ]);

        if (!accessToken && !refreshToken) {
            return null;
        }

        try {
            if (!accessToken && refreshToken) {
                const tokens = await refreshTokensRequest({ refreshToken });
                if (!tokens.access?.token) {
                    await clearTokens();
                    return null;
                }
                await saveTokens(tokens);
            }

            return await getMeRequest();
        } catch {
            await clearTokens();
            return null;
        }
    },

    async loginAsGuest(): Promise<AuthenticatedUser> {
        const tokens = await loginAsGuestRequest();

        if (!tokens.access?.token) {
            throw new Error("Réponse d'authentification invalide.");
        }

        await saveTokens(tokens);
        return getMeRequest();
    },

    async loginWithGoogle(): Promise<AuthenticatedUser | null> {
        const redirectUrl = Linking.createURL("auth/callback");
        const authUrl = `${BACKEND_URL}/oauth2/authorization/google?redirect_uri=${encodeURIComponent(redirectUrl)}`;

        const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

        if (result.type !== "success" || !result.url) {
            return null;
        }

        const params = parseCallbackParams(result.url);

        if (params.error) {
            throw new Error(params.error_description ?? params.error);
        }

        const accessToken = params.accessToken ?? params.access_token ?? params.token;
        const refreshToken = params.refreshToken ?? params.refresh_token;

        if (!accessToken) {
            throw new Error("La connexion Google n'a pas renvoyé de jeton valide.");
        }

        await saveTokens({
            access: { token: accessToken },
            refresh: refreshToken ? { token: refreshToken } : undefined,
        });

        return getMeRequest();
    },

    async logout(): Promise<void> {
        try {
            await logoutRequest();
        } catch {
            // Even if the server call fails, clear local tokens.
        } finally {
            await clearTokens();
        }
    },
};
