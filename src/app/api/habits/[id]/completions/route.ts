import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: habitId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Verify habit belongs to user
  const { data: habit } = await supabase
    .from("habits")
    .select("id")
    .eq("id", habitId)
    .eq("user_id", user.id)
    .single();

  if (!habit) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { date } = await req.json();
  if (!date) return NextResponse.json({ error: "Date is required" }, { status: 400 });

  // Check if completion exists
  const { data: existing } = await supabase
    .from("habit_completions")
    .select("id")
    .eq("habit_id", habitId)
    .eq("date", date)
    .single();

  if (existing) {
    // Remove completion (untoggle)
    await supabase.from("habit_completions").delete().eq("id", existing.id);
    return NextResponse.json({ completed: false, date });
  } else {
    // Add completion
    await supabase.from("habit_completions").insert({ habit_id: habitId, date });
    return NextResponse.json({ completed: true, date });
  }
}
