import DefenseContractingClient from "./DefenseContractingClient";
import { getGovPackingStats } from "@/lib/govpacking-stats";

export const revalidate = 600; // refresh the numbers in the page itself every 10 minutes

export default async function DefenseContractingPage() {
  return <DefenseContractingClient initialStats={await getGovPackingStats({ next: { revalidate: 600 } })} />;
}
