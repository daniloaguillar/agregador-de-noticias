import { NextRequest, NextResponse } from "next/server";
import { FactCheckResult } from "@/lib/types";

const FACT_CHECK_API_KEY = process.env.GOOGLE_FACT_CHECK_API_KEY;
const FACT_CHECK_ENDPOINT = "https://factchecktools.googleapis.com/v1alpha1/claims:search";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "q param required" }, { status: 400 });
  }

  if (!FACT_CHECK_API_KEY) {
    return NextResponse.json({ results: [], hasKey: false });
  }

  try {
    const url = new URL(FACT_CHECK_ENDPOINT);
    url.searchParams.set("query", query);
    url.searchParams.set("key", FACT_CHECK_API_KEY);
    url.searchParams.set("languageCode", "pt");

    const res = await fetch(url.toString(), { next: { revalidate: 3600 } });

    if (!res.ok) {
      return NextResponse.json({ results: [], hasKey: true, error: "API error" });
    }

    const data = await res.json();
    const results: FactCheckResult[] = (data.claims ?? []).slice(0, 3);

    return NextResponse.json({ results, hasKey: true });
  } catch {
    return NextResponse.json({ results: [], hasKey: true, error: "Request failed" });
  }
}
