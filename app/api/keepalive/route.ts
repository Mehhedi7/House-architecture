import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  const secret = process.env.KEEPALIVE_SECRET;
  const authHeader = request.headers.get("authorization");
  const tokenParam = request.nextUrl.searchParams.get("token");
  const provided = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : tokenParam;

  if (!secret || provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: "Supabase env vars missing" },
      { status: 500 }
    );
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await supabase
      .from("gp_designs")
      .select("id")
      .limit(1);

    return NextResponse.json({
      ok: true,
      dbChecked: !error,
      note: error ? error.message : "gp_designs reachable",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
