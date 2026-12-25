// Live GovPacking numbers: used by /api/stats and to render pages on the server,
// so visitors never see old placeholder numbers while a page loads.
// Source of truth: the GovPacking site stats API. Numbers may arrive as strings, so coerce them.
const STATS_URL = "https://govpacking.com/api/site/stats";

export interface GovPackingStats {
  dlaContracts: number;
  dollarAmount: number;
  quotesReceived: number;
  ordersCompleted: number;
  inProgress: number;
  lastSynced: string;
}

// Real numbers on 12/24/2026. Only used if the fetch fails and nothing newer was fetched yet.
const FALLBACK = {
  dlaContracts: 361,
  dollarAmount: 10695499,
  quotesReceived: 2142,
  ordersCompleted: 191,
  inProgress: 37,
};

// Last successful answer, preferred over FALLBACK. Per-instance memory; resets on redeploy.
let lastGood: GovPackingStats | null = null;

function num(v: unknown, fallback: number): number {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : fallback;
}

export async function getGovPackingStats(
  options: { cache?: "no-store"; next?: { revalidate: number } }
): Promise<GovPackingStats> {
  try {
    const res = await fetch(STATS_URL, { ...options, signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const data = await res.json();
      lastGood = {
        dlaContracts: num(data.dlaContracts, FALLBACK.dlaContracts),
        dollarAmount: num(data.dollarAmount, FALLBACK.dollarAmount),
        quotesReceived: num(data.quotesReceived, FALLBACK.quotesReceived),
        ordersCompleted: num(data.ordersCompleted, FALLBACK.ordersCompleted),
        inProgress: num(data.inProgress, FALLBACK.inProgress),
        lastSynced: typeof data.lastSynced === "string" ? data.lastSynced : new Date().toISOString(),
      };
    }
  } catch {
    // Use the last good numbers, or the fallback
  }
  return lastGood ?? { ...FALLBACK, lastSynced: new Date().toISOString() };
}
