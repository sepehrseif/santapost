/** Row contracts come directly from Lovable's managed schema. */
import type { Database } from "@/integrations/supabase/types";
export type AssignmentRow = Database["public"]["Tables"]["exchange_assignments"]["Row"];
export type AccountGiftRow = Database["public"]["Tables"]["account_gifts"]["Row"];
