/** Shared client uses Lovable's regenerated database contract. */
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
export type AppDatabase = Database;
export const accountDb = supabase;
