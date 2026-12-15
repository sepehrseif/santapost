export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      account_collections: {
        Row: {
          state: NonNullable<Json>
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          state: NonNullable<Json>
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          state?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_collections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      account_gifts: {
        Row: {
          assignment_id: string
          created_at: string
          id: string
          opened_at: string | null
          payload: NonNullable<Json>
          reactions: string[]
          recipient_id: string
          reveal_sender: string
          sender_id: string
          sender_look: Json | null
          sender_name: string
          thank_you: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          created_at?: string
          id?: string
          opened_at?: string | null
          payload: NonNullable<Json>
          reactions?: string[]
          recipient_id: string
          reveal_sender?: string
          sender_id: string
          sender_look?: Json | null
          sender_name: string
          thank_you?: string | null
        }
        Update: {
          assignment_id?: string
          created_at?: string
          id?: string
          opened_at?: string | null
          payload?: NonNullable<Json>
          reactions?: string[]
          recipient_id?: string
          reveal_sender?: string
          sender_id?: string
          sender_look?: Json | null
          sender_name?: string
          thank_you?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_gifts_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: true
            referencedRelation: "exchange_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_gifts_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_gifts_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_request_budget: {
        Row: {
          day: string
          requests: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          requests: number
          user_id: string
        }
        Update: {
          day?: string
          requests?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_request_budget_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_suggestions: {
        Row: {
          assignment_id: string
          created_at: string
          giver_id: string
          ideas: NonNullable<Json>
          taste_updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          created_at?: string
          giver_id: string
          ideas: NonNullable<Json>
          taste_updated_at?: string | null
        }
        Update: {
          assignment_id?: string
          created_at?: string
          giver_id?: string
          ideas?: NonNullable<Json>
          taste_updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_suggestions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: true
            referencedRelation: "exchange_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_suggestions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      club_members: {
        Row: {
          club_id: string
          display_name: string
          id: string
          joined_at: string
          membership_status: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          club_id: string
          display_name: string
          id?: string
          joined_at?: string
          membership_status?: string
          role?: string
          user_id: string
        }
        Update: {
          club_id?: string
          display_name?: string
          id?: string
          joined_at?: string
          membership_status?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_members_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          budget: number | null
          created_at: string
          currency: string
          description: string
          emblem: string
          exchange_date: string | null
          gift_type: string
          id: string
          identity_settings: NonNullable<Json>
          invitation_letter: string
          join_code: string
          join_deadline: string | null
          name: string
          organizer_id: string
          status: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          created_at?: string
          currency?: string
          description?: string
          emblem?: string
          exchange_date?: string | null
          gift_type?: string
          id?: string
          identity_settings?: NonNullable<Json>
          invitation_letter?: string
          join_code?: string
          join_deadline?: string | null
          name: string
          organizer_id: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          budget?: number | null
          created_at?: string
          currency?: string
          description?: string
          emblem?: string
          exchange_date?: string | null
          gift_type?: string
          id?: string
          identity_settings?: NonNullable<Json>
          invitation_letter?: string
          join_code?: string
          join_deadline?: string | null
          name?: string
          organizer_id?: string
          status?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clubs_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_delivery_logs: {
        Row: {
          created_at: string
          delivery_status: string
          id: string
          invitation_id: string | null
          provider_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_status: string
          id?: string
          invitation_id?: string | null
          provider_message_id?: string | null
        }
        Update: {
          created_at?: string
          delivery_status?: string
          id?: string
          invitation_id?: string | null
          provider_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_delivery_logs_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_assignments: {
        Row: {
          by_santa: boolean
          club_id: string | null
          created_at: string
          expires_at: string | null
          giver_id: string
          id: string
          recipient_id: string
          round_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          by_santa?: boolean
          club_id?: string | null
          created_at?: string
          expires_at?: string | null
          giver_id: string
          id?: string
          recipient_id: string
          round_id: string
          status?: string
        }
        Update: {
          by_santa?: boolean
          club_id?: string | null
          created_at?: string
          expires_at?: string | null
          giver_id?: string
          id?: string
          recipient_id?: string
          round_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_assignments_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_assignments_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exchange_assignments_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_by: string | null
          club_id: string
          created_at: string
          expires_at: string
          id: string
          opened_at: string | null
          personal_message: string
          recipient_email: string | null
          recipient_name: string
          responded_at: string | null
          sender_id: string
          sent_at: string | null
          signature: string
          stationery_settings: NonNullable<Json>
          status: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_by?: string | null
          club_id: string
          created_at?: string
          expires_at: string
          id?: string
          opened_at?: string | null
          personal_message: string
          recipient_email?: string | null
          recipient_name: string
          responded_at?: string | null
          sender_id: string
          sent_at?: string | null
          signature: string
          stationery_settings?: NonNullable<Json>
          status?: string
          token_hash: string
        }
        Update: {
          accepted_by?: string | null
          club_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          opened_at?: string | null
          personal_message?: string
          recipient_email?: string | null
          recipient_name?: string
          responded_at?: string | null
          sender_id?: string
          sent_at?: string | null
          signature?: string
          stationery_settings?: NonNullable<Json>
          status?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read_at: string | null
          related_entity_id: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string
          read_at?: string | null
          related_entity_id?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read_at?: string | null
          related_entity_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      player_tastes: {
        Row: {
          answers: NonNullable<Json>
          public_hints: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          public_hints?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          public_hints?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_tastes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_id: string
          avatar_look: Json | null
          bio: string
          created_at: string
          display_name: string
          id: string
          preferred_language: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_id?: string
          avatar_look?: Json | null
          bio?: string
          created_at?: string
          display_name: string
          id: string
          preferred_language?: string
          updated_at?: string
          username: string
        }
        Update: {
          avatar_id?: string
          avatar_look?: Json | null
          bio?: string
          created_at?: string
          display_name?: string
          id?: string
          preferred_language?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          effects_volume: number
          email_notifications: boolean
          music_enabled: boolean
          music_volume: number
          sound_effects_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          effects_volume?: number
          email_notifications?: boolean
          music_enabled?: boolean
          music_volume?: number
          sound_effects_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          effects_volume?: number
          email_notifications?: boolean
          music_enabled?: boolean
          music_volume?: number
          sound_effects_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      worldwide_entries: {
        Row: {
          alias: string
          available: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          available?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          alias?: string
          available?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worldwide_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      act_on_account_gift: {
        Args: {
          p_action: string
          p_actor: string
          p_gift: string
          p_value: string
        }
        Returns: string
      }
      choose_worldwide_recipient: {
        Args: { p_actor: string; p_recipient: string; p_santa: boolean }
        Returns: string
      }
      claim_ai_request: {
        Args: { p_actor: string; p_assignment: string }
        Returns: boolean
      }
      gen_join_code: { Args: Record<PropertyKey, never>; Returns: string }
      send_account_gift: {
        Args: {
          p_actor: string
          p_assignment: string
          p_payload: Json
          p_sender_look: Json
          p_sender_name: string
        }
        Returns: string
      }
      start_club_round: {
        Args: { p_actor: string; p_club: string; p_pairs: Json }
        Returns: string
      }
      user_id_by_email: { Args: { _email: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
