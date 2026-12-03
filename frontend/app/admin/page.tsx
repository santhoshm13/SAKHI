import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/sessionUser";
import { isAdmin } from "@/lib/senseAccess";
import { AdminPanel } from "@/components/admin/AdminPanel";

export const dynamic = "force-dynamic";

// Anyone who is not a master admin (signed out included) gets the normal 404, so the panel's existence stays hidden
export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || !isAdmin(user.email)) notFound();
  return <AdminPanel />;
}
