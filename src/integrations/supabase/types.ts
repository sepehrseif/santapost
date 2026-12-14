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
      profiles: {
        Row: {
          avatar_id: string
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      gen_join_code: { Args: Record<PropertyKey, never>; Returns: string }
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
