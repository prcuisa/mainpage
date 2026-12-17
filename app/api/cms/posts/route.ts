import { NextResponse } from "next/server";
import { getPostStats } from "@/lib/blog";

/** Built once per deploy: article counts for the Studio dashboard. */
export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json(await getPostStats());
}
