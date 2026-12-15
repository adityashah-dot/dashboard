import DashboardClient from "@/components/DashboardClient";
import { readBriefs } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const briefs = await readBriefs();
  return <DashboardClient initialBriefs={briefs} />;
}
