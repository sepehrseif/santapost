/** Explicit additive database contract, until Lovable refreshes generated bindings. */
import type { Json } from "@/integrations/supabase/types";
export type AssignmentRow = { id: string; round_id: string; club_id: string | null; giver_id: string; recipient_id: string; status: string; by_santa: boolean; created_at: string; expires_at: string | null };
export type AccountGiftRow = { id: string; assignment_id: string; sender_id: string; recipient_id: string; payload: Json; sender_name: string; sender_look: Json | null; reveal_sender: string; created_at: string; opened_at: string | null; reactions: string[]; thank_you: string | null };
type Table<R> = { Row: R; Insert: Partial<R>; Update: Partial<R>; Relationships: [] };
export type ExchangeTables = {
  ai_suggestions: Table<{ assignment_id: string; giver_id: string; taste_updated_at: string | null; ideas: Json; created_at: string }>;
  ai_request_budget: Table<{ user_id: string; day: string; requests: number }>;
  exchange_assignments: Table<AssignmentRow>;
  account_gifts: Table<AccountGiftRow>;
  worldwide_entries: Table<{ user_id: string; alias: string; available: boolean; updated_at: string }>;
};
export type ExchangeFunctions = {
  claim_ai_request: { Args: { p_actor: string; p_assignment: string }; Returns: boolean };
  start_club_round: { Args: { p_actor: string; p_club: string; p_pairs: Json }; Returns: string };
  choose_worldwide_recipient: { Args: { p_actor: string; p_recipient: string; p_santa: boolean }; Returns: string };
  send_account_gift: { Args: { p_actor: string; p_assignment: string; p_payload: Json; p_sender_name: string; p_sender_look: Json | null }; Returns: string };
  act_on_account_gift: { Args: { p_actor: string; p_gift: string; p_action: string; p_value: string }; Returns: string };
};
