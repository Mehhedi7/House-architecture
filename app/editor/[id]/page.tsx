import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DesignRecord } from "@/lib/types";
import { EditorClient } from "@/components/editor/EditorClient";

async function EditorServer({ id }: { id: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("gp_designs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    notFound();
  }

  return <EditorClient initialDesign={data as DesignRecord} />;
}

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="h-dvh w-full bg-white flex items-center justify-center text-sm text-zinc-500">
          Loading editor...
        </div>
      }
    >
      <EditorServer id={id} />
    </Suspense>
  );
}
