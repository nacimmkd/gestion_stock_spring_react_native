import { api } from "../../shared/api/client";
import type {
    AuthenticatedUser,
    AuthTokens,
    RefreshTokenRequest,
} from "../../shared/api/types";

export async function loginAsGuestRequest(): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>("/auth/mobile/guest");
    return data;
}

export async function refreshTokensRequest(
    request: RefreshTokenRequest,
): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>("/auth/mobile/refresh", request);
    return data;
}

export async function logoutRequest(): Promise<void> {
    await api.post("/auth/mobile/logout");
}

export async function getMeRequest(): Promise<AuthenticatedUser> {
    const { data } = await api.get<AuthenticatedUser>("/auth/mobile/me");
    return data;
}
