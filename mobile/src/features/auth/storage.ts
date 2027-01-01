import * as SecureStore from "expo-secure-store";
import type { AuthTokens } from "../../shared/api/types";

const ACCESS_TOKEN_KEY = "auth_access_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";

const memoryFallback = new Map<string, string>();
let secureStoreAvailable: boolean | null = null;

async function canUseSecureStore(): Promise<boolean> {
    if (secureStoreAvailable === null) {
        secureStoreAvailable = await SecureStore.isAvailableAsync();
    }
    return secureStoreAvailable;
}

async function getItem(key: string): Promise<string | null> {
    if (await canUseSecureStore()) {
        return SecureStore.getItemAsync(key);
    }
    if (typeof localStorage !== "undefined") {
        return localStorage.getItem(key);
    }
    return memoryFallback.get(key) ?? null;
}

async function setItem(key: string, value: string): Promise<void> {
    if (await canUseSecureStore()) {
        await SecureStore.setItemAsync(key, value);
        return;
    }
    if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
        return;
    }
    memoryFallback.set(key, value);
}

async function deleteItem(key: string): Promise<void> {
    if (await canUseSecureStore()) {
        await SecureStore.deleteItemAsync(key);
        return;
    }
    if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
        return;
    }
    memoryFallback.delete(key);
}

export function getAccessToken(): Promise<string | null> {
    return getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): Promise<string | null> {
    return getItem(REFRESH_TOKEN_KEY);
}

export async function saveTokens(tokens: AuthTokens): Promise<void> {
    const writes: Promise<void>[] = [];

    if (tokens.access?.token) {
        writes.push(setItem(ACCESS_TOKEN_KEY, tokens.access.token));
    }
    if (tokens.refresh?.token) {
        writes.push(setItem(REFRESH_TOKEN_KEY, tokens.refresh.token));
    }

    await Promise.all(writes);
}

export async function clearTokens(): Promise<void> {
    await Promise.all([
        deleteItem(ACCESS_TOKEN_KEY),
        deleteItem(REFRESH_TOKEN_KEY),
    ]);
}
