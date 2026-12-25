import { NextResponse } from "next/server";
import { getGovPackingStats } from "@/lib/govpacking-stats";

export const dynamic = "force-dynamic";

export async function GET() {
  const govpackingStats = await getGovPackingStats({ cache: "no-store" });

  const resp = NextResponse.json({
    site: "mend-website",
    govpacking: govpackingStats,
    company: {
      totalContracts: govpackingStats.dlaContracts,
      manufacturingPartners: 62,
      yearsExperience: new Date().getFullYear() - 2010,
    },
    lastSynced: govpackingStats.lastSynced,
  });

  resp.headers.set("Access-Control-Allow-Origin", "*");
  return resp;
}
