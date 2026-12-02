import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { ViewerProvider } from "../context/ViewerContext";

export default async function SanctuaryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <ViewerProvider>{children}</ViewerProvider>;
}