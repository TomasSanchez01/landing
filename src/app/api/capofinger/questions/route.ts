import { NextResponse } from "next/server";
import { getCapofingerSettings } from "@/lib/capofinger";

export const dynamic = "force-dynamic";

export async function GET() {
  const { questions, clubs, clubQuestions } = await getCapofingerSettings();
  return NextResponse.json({ questions, clubs, clubQuestions });
}
