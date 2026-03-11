import { cookies } from "next/headers";
import { createHmac } from "crypto";

const COOKIE_NAME = "admin_token";
const TOKEN_VALUE = "authenticated";

function getSecret(): string {
    return process.env.ADMIN_PASSWORD || "fallback-secret";
}

export function signToken(): string {
    const hmac = createHmac("sha256", getSecret());
    hmac.update(TOKEN_VALUE);
    return hmac.digest("hex");
}

export function verifyToken(token: string): boolean {
    return token === signToken();
}

export async function setAuthCookie() {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, signToken(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });
}

export async function isAuthenticated(): Promise<boolean> {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return false;
    return verifyToken(token);
}
