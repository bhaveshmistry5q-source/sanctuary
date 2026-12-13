"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useViewer } from "../../context/ViewerContext";
import { friendlyError } from "@/lib/errors";
import BookOfUs from "../components/BookOfUs";
import { Spread, Msg } from "../components/BookOfUs";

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

  // આપણે ડેટાબેઝના મેસેજને Claude ના ફોર્મેટમાં ફેરવીશું
  const myMsgs: Msg[] = chats.map((c) => [
    c.sender === "Bhavii" ? "B" : "V", 
    c.message, 
    c.message_date || ""
  ]);

  // 1st પેજ પર લેટર, અને 2nd પેજ પર ચેટ
  const customSpreads: Spread[] = [
    {
      left: { kind: "letter" },
      right: { 
        kind: "chat", 
        title: "Our Chats", 
        sub: "A never-ending conversation ♡", 
        infinity: true,
        msgs: myMsgs.length > 0 ? myMsgs : [["B", "No messages yet...", "Now"]] 
      },
    },
    // આપણે અહીં બીજા પેજ ઉમેરી શકીએ, પણ હાલ 1 જ રાખીએ
    {
      left: { kind: "end" },
      right: { kind: "end" }
    }
  ];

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
      <BookOfUs spreads={customSpreads} showControls={false} />
    </main>
  );
}