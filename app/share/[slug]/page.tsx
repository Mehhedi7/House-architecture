import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DesignRecord } from "@/lib/types";
import { EditorClient } from "@/components/editor/EditorClient";

async function ShareServer({ slug }: { slug: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gp_designs")
    .select("*")
    .eq("share_slug", slug)
    .eq("share_enabled", true)
    .single();

  if (error || !data) {
    notFound();
  }

  return <EditorClient initialDesign={data as DesignRecord} readOnly />;
}

export default async function SharePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="h-dvh w-full bg-white flex items-center justify-center text-sm text-zinc-500">
          Loading shared plan...
        </div>
      }
    >
      <ShareServer slug={slug} />
    </Suspense>
  );
}
