"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  name: "Bhavii" | "Vaiduu";
  partner_id: string;
};

type ViewerContextType = {
  viewer: Profile | null;
  partner: Profile | null;
  loading: boolean;
};

const ViewerContext = createContext<ViewerContextType>({
  viewer: null,
  partner: null,
  loading: true,
});

export function ViewerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [viewer, setViewer] = useState<Profile | null>(null);
  const [partner, setPartner] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfiles = async () => {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, name, partner_id")
        .eq("id", user.id)
        .single();

      if (error || !profile) {
        console.error("VIEWER PROFILE ERROR:", error);
        setLoading(false);
        return;
      }

      const { data: partnerProfile, error: partnerError } = await supabase
        .from("profiles")
        .select("id, name, partner_id")
        .eq("id", profile.partner_id)
        .single();

      if (partnerError || !partnerProfile) {
        console.error("PARTNER PROFILE ERROR:", partnerError);
        setLoading(false);
        return;
      }

      setViewer(profile);
      setPartner(partnerProfile);
      setLoading(false);
    };

    loadProfiles();
  }, []);

  return (
    <ViewerContext.Provider value={{ viewer, partner, loading }}>
      {children}
    </ViewerContext.Provider>
  );
}

export function useViewer() {
  return useContext(ViewerContext);
}