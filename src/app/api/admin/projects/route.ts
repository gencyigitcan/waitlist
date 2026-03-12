import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
    try {
        const { data, error } = await supabase.from("waitlist").select("project");
        if (error) {
            throw error;
        }

        const uniqueProjects = Array.from(new Set(data.map(p => p.project)));
        return NextResponse.json({ success: true, projects: uniqueProjects });
    } catch (error) {
        console.error("Error fetching projects:", error);
        return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
    }
}
