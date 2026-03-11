import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function GET() {
    const authed = await isAuthenticated();
    if (!authed) {
        return NextResponse.json(
            { success: false, message: "Unauthorized" },
            { status: 401 }
        );
    }

    const { data, error } = await supabase
        .from("waitlist")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Failed to fetch entries:", error);
        return NextResponse.json(
            { success: false, message: "Failed to fetch entries." },
            { status: 500 }
        );
    }

    return NextResponse.json({ success: true, data });
}
