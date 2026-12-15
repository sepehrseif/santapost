/** Additive schema contract for the pending avatar column; generated bindings stay untouched. */
import type { ExchangeTables, ExchangeFunctions } from "./exchange-types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
type Profile = Database["public"]["Tables"]["profiles"];
export type AppDatabase = Omit<Database, "public"> & {
  public: Omit<Database["public"], "Tables" | "Functions"> & {
    Functions: Database["public"]["Functions"] & ExchangeFunctions;
    Tables: Omit<Database["public"]["Tables"], "profiles"> & ExchangeTables & {
      player_tastes: {
        Row: { user_id: string; answers: Json; public_hints: string[]; updated_at: string };
        Insert: { user_id: string; answers: Json; public_hints: string[]; updated_at?: string };
        Update: { answers?: Json; public_hints?: string[]; updated_at?: string };
        Relationships: [];
      };
      account_collections: {
        Row: { user_id: string; state: Json; version: number; updated_at: string };
        Insert: { user_id: string; state: Json; version?: number; updated_at?: string };
        Update: { state?: Json; version?: number; updated_at?: string };
        Relationships: [];
      };
      profiles: Omit<Profile, "Row" | "Insert" | "Update"> & {
        Row: Profile["Row"] & { avatar_look: Json | null };
        Insert: Profile["Insert"] & { avatar_look?: Json | null };
        Update: Profile["Update"] & { avatar_look?: Json | null };
      };
    };
  };
};
export const accountDb = supabase as unknown as SupabaseClient<AppDatabase>;
