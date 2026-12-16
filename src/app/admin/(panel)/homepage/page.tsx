import { Suspense } from "react";
import { adminSettings, requireAdminPage } from "@/lib/admin";
import { AdminLoading } from "@/components/admin/loading";
import { HomepageForm } from "@/components/admin/settings-forms";

export const metadata = { title: "Homepage" };

async function Inner() {
  const { db } = await requireAdminPage();
  return <HomepageForm settings={await adminSettings(db)} />;
}

export default function Page() {
  return <Suspense fallback={<AdminLoading />}><Inner /></Suspense>;
}
