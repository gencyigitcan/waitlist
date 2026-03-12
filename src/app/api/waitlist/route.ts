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

        // Fetch global rate limit settings
        const { data: globalSettings } = await supabase
            .from("project_settings")
            .select("is_rate_limit_enabled, rate_limit_max, rate_limit_days")
            .eq("project", "__default__")
            .single();

        const isRateLimitEnabled = globalSettings?.is_rate_limit_enabled ?? true;
        const rateLimitMax = globalSettings?.rate_limit_max ?? RATE_LIMIT_MAX;
        const rateLimitDays = globalSettings?.rate_limit_days ?? RATE_LIMIT_DAYS;

        if (isRateLimitEnabled) {
            // Rate limit check
            const limitDate = new Date();
            limitDate.setDate(limitDate.getDate() - rateLimitDays);

            const { count, error: countError } = await supabase
                .from("waitlist")
                .select("*", { count: "exact", head: true })
                .eq("email", email.toLowerCase())
                .gte("created_at", limitDate.toISOString());

            if (countError) {
                console.error("Rate limit check failed:", countError);
                return NextResponse.json(
                    { success: false, message: "Internal server error." },
                    { status: 500 }
                );
            }

            if (count !== null && count >= rateLimitMax) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `Rate limit exceeded. You can only join ${rateLimitMax} times every ${rateLimitDays} days.`,
                    },
                    { status: 429 }
                );
            }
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
        sendConfirmationEmail(email.toLowerCase(), project);
        notifyAdmin({ email: email.toLowerCase(), project, source });

        return NextResponse.json({
            success: true,
            message: "Demo talebiniz alındı, bekleme listesine eklendiniz.",
        });
    } catch (err) {
        console.error("Waitlist API Error:", err);
        return NextResponse.json(
            { success: false, message: "Invalid request body." },
            { status: 400 }
        );
    }
}
