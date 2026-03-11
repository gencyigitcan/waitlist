import { NextResponse } from "next/server";
import { setAuthCookie } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const { password } = await request.json();

        if (!password || password !== process.env.ADMIN_PASSWORD) {
            return NextResponse.json(
                { success: false, message: "Invalid password." },
                { status: 401 }
            );
        }

        await setAuthCookie();

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid request." },
            { status: 400 }
        );
    }
}
