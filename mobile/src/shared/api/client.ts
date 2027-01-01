import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
    clearTokens,
    getAccessToken,
    getRefreshToken,
    saveTokens,
} from "../../features/auth/storage";
import type { AuthTokens, ErrorDto } from "./types";

export const BACKEND_URL: string = "http://10.140.225.66:8080";
export const API_URL: string = `${BACKEND_URL}/api/v1`;

type RetryableRequestConfig = InternalAxiosRequestConfig & {
    _retry?: boolean;
};

const PUBLIC_AUTH_PATHS = ["/auth/mobile/guest", "/auth/mobile/refresh"];
const NO_REFRESH_PATHS = [...PUBLIC_AUTH_PATHS, "/auth/mobile/logout"];

let unauthorizedHandler: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
    unauthorizedHandler = handler;
}

export const api = axios.create({
    baseURL: API_URL,
    timeout: 5000,
});

api.interceptors.request.use(async (config) => {
    const url = config.url ?? "";
    const isPublicAuth = PUBLIC_AUTH_PATHS.some((path) => url.includes(path));

    if (!isPublicAuth) {
        const token = await getAccessToken();
        if (token) {
            config.headers.set("Authorization", `Bearer ${token}`);
        }
    }

    return config;
});

async function refreshAccessToken(): Promise<string | null> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const refreshToken = await getRefreshToken();
            if (!refreshToken) {
                return null;
            }

            try {
                const { data } = await axios.post<AuthTokens>(
                    `${API_URL}/auth/mobile/refresh`,
                    { refreshToken },
                    { timeout: 5000 },
                );

                if (!data.access?.token) {
                    return null;
                }

                await saveTokens(data);
                return data.access.token;
            } catch {
                return null;
            } finally {
                refreshPromise = null;
            }
        })();
    }

    return refreshPromise;
}

api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ErrorDto>) => {
        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const url = originalRequest?.url ?? "";
        const shouldSkipRefresh = NO_REFRESH_PATHS.some((path) => url.includes(path));

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !shouldSkipRefresh
        ) {
            originalRequest._retry = true;
            const newAccessToken = await refreshAccessToken();

            if (newAccessToken) {
                originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);
                return api(originalRequest);
            }

            await clearTokens();
            unauthorizedHandler?.();
        }

        error.message = toMessage(error);
        return Promise.reject(error);
    },
);

function toMessage(error: AxiosError<ErrorDto>): string {
    if (!error.response) {
        return "Impossible de joindre le serveur. Vérifie ta connexion.";
    }

    const { status, data } = error.response;

    if (data?.message) return data.message;
    if (status === 400) return "Certains champs sont invalides.";
    if (status === 401) return "Ta session a expiré. Reconnecte-toi.";
    if (status === 403) return "Tu n'as pas l'autorisation d'effectuer cette action.";
    if (status >= 500) return "Le serveur a rencontré un problème. Réessaie plus tard.";

    return "Une erreur est survenue.";
}
