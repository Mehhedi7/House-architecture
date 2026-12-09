import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/components/DashboardClient";

async function DashboardServer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <DashboardClient userId={user.id} userEmail={user.email} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-6">
          <div className="h-10 w-48 bg-zinc-100 rounded-lg animate-pulse" />
        </div>
      }
    >
      <DashboardServer />
    </Suspense>
  );
}
