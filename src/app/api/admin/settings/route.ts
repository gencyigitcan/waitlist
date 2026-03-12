import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const project = searchParams.get("project");

    if (!project) {
        return NextResponse.json({ success: false, message: "Project parameter is required" }, { status: 400 });
    }

    try {
        const { data, error } = await supabase
            .from("project_settings")
            .select("*")
            .eq("project", project)
            .single();

        if (error && error.code !== "PGRST116") { // PGRST116 is "no rows found"
            throw error;
        }

        return NextResponse.json({ success: true, data: data || null });
    } catch (error) {
        console.error("Error fetching project settings:", error);
        return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { project, email_subject, email_html, email_from_name, is_rate_limit_enabled, rate_limit_max, rate_limit_days } = body;

        if (!project) {
            return NextResponse.json({ success: false, message: "Project is required" }, { status: 400 });
        }

        const { error } = await supabase
            .from("project_settings")
            .upsert({
                project,
                email_from_name,
                email_subject,
                email_html,
                is_rate_limit_enabled,
                rate_limit_max,
                rate_limit_days,
                updated_at: new Date().toISOString(),
            });

        if (error) throw error;

        return NextResponse.json({ success: true, message: "Settings saved successfully" });
    } catch (error) {
        console.error("Error saving project settings:", error);
        return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
    }
}
