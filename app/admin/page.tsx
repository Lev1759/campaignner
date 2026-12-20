import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";
import { getAdminOverviewSnapshot } from "@/services/trafficService";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const initialSnapshot = await getAdminOverviewSnapshot();
  return <AdminOverviewClient initialSnapshot={initialSnapshot} />;
}
