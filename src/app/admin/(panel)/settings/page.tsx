import { Suspense } from "react";
import { adminSettings, requireAdminPage } from "@/lib/admin";
import { AdminLoading } from "@/components/admin/loading";
import { SettingsForm } from "@/components/admin/settings-forms";

export const metadata = { title: "Settings" };

async function Inner() {
  const { db } = await requireAdminPage();
  return <SettingsForm settings={await adminSettings(db)} />;
}

export default function Page() {
  return <Suspense fallback={<AdminLoading />}><Inner /></Suspense>;
}
