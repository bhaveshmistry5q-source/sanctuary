"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useViewer } from "../../context/ViewerContext";
import { friendlyError } from "@/lib/errors";
import BookOfUs from "../components/BookOfUs";
import { Spread, Msg, ChatData } from "../components/BookOfUs";

export default function BookPage() {
  const router = useRouter();
  const supabase = createClient();
  const { viewer } = useViewer();

  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("book_chats")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) setError(friendlyError(error.message));
      else setChats(data ?? []);
      
      setLoading(false);
    };
    load();
  }, [supabase]);

  if (loading) return <main className="min-h-screen bg-[#1F1812] flex items-center justify-center text-[#A89678]">Opening the book...</main>;

  const all: Msg[] = chats.map((c) => [
    c.sender === "Bhavii" ? "B" : "V",
    c.message,
    c.message_date || "",
  ]);

  // 7 messages per page. Page 1 = letter + first chat page, then chats on both pages.
  const PER_PAGE = 7;
  const pages: ChatData[] = [];
  for (let i = 0; i < all.length; i += PER_PAGE) {
    pages.push({ kind: "chat", day: "♡", msgs: all.slice(i, i + PER_PAGE) });
  }
  if (pages.length === 0) {
    pages.push({ kind: "chat", day: "♡", msgs: [["B", "No messages yet...", "Now"]] });
  }
  pages[0] = {
    ...pages[0],
    title: "Our Chats",
    sub: "A never-ending conversation ♡",
    infinity: true,
  };

  const customSpreads: Spread[] = [{ left: { kind: "letter" }, right: pages[0] }];
  for (let i = 1; i < pages.length; i += 2) {
    customSpreads.push({ left: pages[i], right: pages[i + 1] ?? { kind: "end" } });
  }
  if (customSpreads[customSpreads.length - 1].right.kind !== "end") {
    customSpreads.push({ left: { kind: "end" }, right: { kind: "end" } });
  }

  return (
    <main className="relative min-h-screen bg-[#0e0703] text-[#F2E4C9]">
      <button 
        onClick={() => router.push("/sanctuary")} 
        className="absolute top-4 left-4 z-50 font-mono-retro text-[10px] uppercase tracking-[0.2em] text-[#D9A441] hover:text-[#F2E4C9] transition-colors"
      >
        ← Back to Sanctuary
      </button>

      {/* આપણે Claude નો બનાવેલો કોમ્પોનન્ટ વાપરીશું */}
      <BookOfUs spreads={customSpreads} />
    </main>
  );
}