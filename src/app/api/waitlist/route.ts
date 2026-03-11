import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendConfirmationEmail, notifyAdmin } from "@/lib/resend";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_DAYS = 7;

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, project, source = "" } = body;

        // Validate required fields
        if (!email || !project) {
            return NextResponse.json(
                { success: false, message: "Email and project are required." },
                { status: 400 }
            );
        }

        // Validate email format
        if (!EMAIL_REGEX.test(email)) {
            return NextResponse.json(
                { success: false, message: "Invalid email format." },
                { status: 400 }
            );
        }

        // Rate limit: max 3 requests per 7 days for the same email
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - RATE_LIMIT_DAYS);

        const { count, error: countError } = await supabase
            .from("waitlist")
            .select("*", { count: "exact", head: true })
            .eq("email", email.toLowerCase())
            .gte("created_at", sevenDaysAgo.toISOString());

        if (countError) {
            console.error("Rate limit check failed:", countError);
            return NextResponse.json(
                { success: false, message: "Internal server error." },
                { status: 500 }
            );
        }

        if (count !== null && count >= RATE_LIMIT_MAX) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Rate limit exceeded. Please try again later.",
                },
                { status: 429 }
            );
        }

        // Insert into Supabase
        const { error: insertError } = await supabase.from("waitlist").insert({
            email: email.toLowerCase(),
            project,
            source,
        });

        if (insertError) {
            console.error("Insert failed:", insertError);
            return NextResponse.json(
                { success: false, message: "Failed to save entry." },
                { status: 500 }
            );
        }

        // Send emails (non-blocking)
        sendConfirmationEmail(email.toLowerCase());
        notifyAdmin({ email: email.toLowerCase(), project, source });

        return NextResponse.json({
            success: true,
            message: "Demo talebiniz alındı, bekleme listesine eklendiniz.",
        });
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid request body." },
            { status: 400 }
        );
    }
}
