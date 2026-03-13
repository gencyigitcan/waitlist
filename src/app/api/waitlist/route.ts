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

        // Fetch project-specific settings or fallback to global
        const { data: projectSettings } = await supabase
            .from("project_settings")
            .select("project, is_rate_limit_enabled, rate_limit_max, rate_limit_days")
            .or(`project.eq.${project},project.eq.__default__`)
            .order("project", { ascending: false });

        const settings = (projectSettings as any[])?.find(s => s.project === project) || 
                         (projectSettings as any[])?.find(s => s.project === "__default__");

        const isRateLimitEnabled = settings?.is_rate_limit_enabled ?? true;
        const rateLimitMax = settings?.rate_limit_max ?? RATE_LIMIT_MAX;
        const rateLimitDays = settings?.rate_limit_days ?? RATE_LIMIT_DAYS;

        if (isRateLimitEnabled) {
            // Rate limit check
            const limitDate = new Date();
            limitDate.setDate(limitDate.getDate() - rateLimitDays);

            const { count, error: countError } = await supabase
                .from("waitlist")
                .select("*", { count: "exact", head: true })
                .eq("email", email.toLowerCase())
                .eq("project", project) // Only limit for this specific project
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
                        message: `Rate limit exceeded for this project. You can only join ${rateLimitMax} times every ${rateLimitDays} days.`,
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
