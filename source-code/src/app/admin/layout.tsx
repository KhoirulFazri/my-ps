import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin/dashboard");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/?error=unauthorized");
  }

  return (
    <AdminShell
      adminName={session.user.name || "Admin"}
      adminEmail={session.user.email || ""}
    >
      {children}
    </AdminShell>
  );
}
