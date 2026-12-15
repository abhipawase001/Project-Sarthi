export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      anomalies: {
        Row: {
          ai_explanation: string | null;
          bus_id: string;
          created_at: string;
          id: string;
          lat: number | null;
          lng: number | null;
          message: string;
          severity: string;
          status: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          ai_explanation?: string | null;
          bus_id: string;
          created_at?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          message: string;
          severity?: string;
          status?: string;
          type: string;
        };
        Update: {
          ai_explanation?: string | null;
          bus_id?: string;
          created_at?: string;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          message?: string;
          severity?: string;
          status?: string;
          type?: string;
        };
        Relationships: [];
      };
      bus_pings: {
        Row: {
          accuracy_m: number | null;
          bus_id: string;
          client_ping_id: string | null;
          created_at: string;
          driver_id: string | null;
          heading: number;
          id: string;
          lat: number;
          lng: number;
          observed_at: string;
          occupancy: string;
          roster_id: string | null;
          route: string;
          speed: number;
        };
        ComputedFields: never;
        Insert: {
          accuracy_m?: number | null;
          bus_id: string;
          client_ping_id?: string | null;
          created_at?: string;
          driver_id?: string | null;
          heading?: number;
          id?: string;
          lat: number;
          lng: number;
          observed_at?: string;
          occupancy?: string;
          roster_id?: string | null;
          route: string;
          speed?: number;
        };
        Update: {
          accuracy_m?: number | null;
          bus_id?: string;
          client_ping_id?: string | null;
          created_at?: string;
          driver_id?: string | null;
          heading?: number;
          id?: string;
          lat?: number;
          lng?: number;
          observed_at?: string;
          occupancy?: string;
          roster_id?: string | null;
          route?: string;
          speed?: number;
        };
        Relationships: [
          {
            foreignKeyName: "bus_pings_driver_id_fkey";
            columns: ["driver_id"];
            isOneToOne: false;
            referencedRelation: "drivers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bus_pings_driver_id_fkey";
            columns: ["driver_id"];
            isOneToOne: false;
            referencedRelation: "public_drivers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bus_pings_roster_id_fkey";
            columns: ["roster_id"];
            isOneToOne: false;
            referencedRelation: "roster";
            referencedColumns: ["id"];
          },
        ];
      };
      buses: {
        Row: {
          capacity: number;
          created_at: string;
          fuel_type: string;
          health_score: number;
          last_service_at: string | null;
          next_service_km: number | null;
          odometer_km: number;
          reg_no: string;
          route: string | null;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          capacity?: number;
          created_at?: string;
          fuel_type?: string;
          health_score?: number;
          last_service_at?: string | null;
          next_service_km?: number | null;
          odometer_km?: number;
          reg_no: string;
          route?: string | null;
          status?: string;
        };
        Update: {
          capacity?: number;
          created_at?: string;
          fuel_type?: string;
          health_score?: number;
          last_service_at?: string | null;
          next_service_km?: number | null;
          odometer_km?: number;
          reg_no?: string;
          route?: string | null;
          status?: string;
        };
        Relationships: [];
      };
      drivers: {
        Row: {
          auth_user_id: string | null;
          created_at: string;
          email: string | null;
          id: string;
          license_expiry: string | null;
          license_no: string | null;
          name: string;
          phone: string | null;
          rating: number;
          role: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          auth_user_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          license_expiry?: string | null;
          license_no?: string | null;
          name: string;
          phone?: string | null;
          rating?: number;
          role?: string;
          status?: string;
        };
        Update: {
          auth_user_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          license_expiry?: string | null;
          license_no?: string | null;
          name?: string;
          phone?: string | null;
          rating?: number;
          role?: string;
          status?: string;
        };
        Relationships: [];
      };
      fuel_logs: {
        Row: {
          bus_reg: string;
          cost: number | null;
          id: string;
          liters: number;
          odometer_km: number | null;
          receipt_path: string | null;
          refueled_at: string;
        };
        ComputedFields: never;
        Insert: {
          bus_reg: string;
          cost?: number | null;
          id?: string;
          liters: number;
          odometer_km?: number | null;
          receipt_path?: string | null;
          refueled_at?: string;
        };
        Update: {
          bus_reg?: string;
          cost?: number | null;
          id?: string;
          liters?: number;
          odometer_km?: number | null;
          receipt_path?: string | null;
          refueled_at?: string;
        };
        Relationships: [];
      };
      incident_reports: {
        Row: {
          bus_id: string | null;
          created_at: string;
          id: string;
          kind: string;
          lat: number | null;
          lng: number | null;
          message: string | null;
          status: string;
          stop_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          bus_id?: string | null;
          created_at?: string;
          id?: string;
          kind: string;
          lat?: number | null;
          lng?: number | null;
          message?: string | null;
          status?: string;
          stop_id?: string | null;
        };
        Update: {
          bus_id?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          lat?: number | null;
          lng?: number | null;
          message?: string | null;
          status?: string;
          stop_id?: string | null;
        };
        Relationships: [];
      };
      ivr_audio_cache: {
        Row: {
          audio_base64: string;
          created_at: string;
          format: string;
          id: string;
          lang: string;
          phrase_key: string;
          text: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          audio_base64: string;
          created_at?: string;
          format?: string;
          id?: string;
          lang: string;
          phrase_key: string;
          text: string;
          updated_at?: string;
        };
        Update: {
          audio_base64?: string;
          created_at?: string;
          format?: string;
          id?: string;
          lang?: string;
          phrase_key?: string;
          text?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ivr_calls: {
        Row: {
          attempts: number;
          call_hash: string;
          created_at: string;
          ended_at: string | null;
          id: string;
          lang: string;
          phone_hash: string | null;
          route: string | null;
          state: string;
          stop_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          call_hash: string;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          lang?: string;
          phone_hash?: string | null;
          route?: string | null;
          state?: string;
          stop_id?: string | null;
          updated_at?: string;
        };
        Update: {
          attempts?: number;
          call_hash?: string;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          lang?: string;
          phone_hash?: string | null;
          route?: string | null;
          state?: string;
          stop_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      live_bus_positions: {
        Row: {
          accuracy_m: number | null;
          bus_id: string;
          heading: number;
          lat: number;
          lng: number;
          observed_at: string;
          occupancy: string;
          received_at: string;
          route: string;
          speed: number;
        };
        ComputedFields: never;
        Insert: {
          accuracy_m?: number | null;
          bus_id: string;
          heading: number;
          lat: number;
          lng: number;
          observed_at: string;
          occupancy: string;
          received_at?: string;
          route: string;
          speed: number;
        };
        Update: {
          accuracy_m?: number | null;
          bus_id?: string;
          heading?: number;
          lat?: number;
          lng?: number;
          observed_at?: string;
          occupancy?: string;
          received_at?: string;
          route?: string;
          speed?: number;
        };
        Relationships: [
          {
            foreignKeyName: "live_bus_positions_bus_id_fkey";
            columns: ["bus_id"];
            isOneToOne: true;
            referencedRelation: "buses";
            referencedColumns: ["reg_no"];
          },
          {
            foreignKeyName: "live_bus_positions_bus_id_fkey";
            columns: ["bus_id"];
            isOneToOne: true;
            referencedRelation: "public_buses";
            referencedColumns: ["reg_no"];
          },
        ];
      };
      roster: {
        Row: {
          bus_reg: string | null;
          conductor_id: string | null;
          created_at: string;
          driver_id: string | null;
          duty_date: string;
          id: string;
          notes: string | null;
          route: string | null;
          shift_end: string;
          shift_start: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          bus_reg?: string | null;
          conductor_id?: string | null;
          created_at?: string;
          driver_id?: string | null;
          duty_date?: string;
          id?: string;
          notes?: string | null;
          route?: string | null;
          shift_end: string;
          shift_start: string;
          status?: string;
        };
        Update: {
          bus_reg?: string | null;
          conductor_id?: string | null;
          created_at?: string;
          driver_id?: string | null;
          duty_date?: string;
          id?: string;
          notes?: string | null;
          route?: string | null;
          shift_end?: string;
          shift_start?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "roster_bus_reg_fkey";
            columns: ["bus_reg"];
            isOneToOne: false;
            referencedRelation: "buses";
            referencedColumns: ["reg_no"];
          },
          {
            foreignKeyName: "roster_bus_reg_fkey";
            columns: ["bus_reg"];
            isOneToOne: false;
            referencedRelation: "public_buses";
            referencedColumns: ["reg_no"];
          },
          {
            foreignKeyName: "roster_conductor_id_fkey";
            columns: ["conductor_id"];
            isOneToOne: false;
            referencedRelation: "drivers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "roster_conductor_id_fkey";
            columns: ["conductor_id"];
            isOneToOne: false;
            referencedRelation: "public_drivers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "roster_driver_id_fkey";
            columns: ["driver_id"];
            isOneToOne: false;
            referencedRelation: "drivers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "roster_driver_id_fkey";
            columns: ["driver_id"];
            isOneToOne: false;
            referencedRelation: "public_drivers";
            referencedColumns: ["id"];
          },
        ];
      };
      service_logs: {
        Row: {
          bus_reg: string;
          id: string;
          kind: string;
          next_due_km: number | null;
          notes: string | null;
          serviced_at: string;
        };
        ComputedFields: never;
        Insert: {
          bus_reg: string;
          id?: string;
          kind: string;
          next_due_km?: number | null;
          notes?: string | null;
          serviced_at?: string;
        };
        Update: {
          bus_reg?: string;
          id?: string;
          kind?: string;
          next_due_km?: number | null;
          notes?: string | null;
          serviced_at?: string;
        };
        Relationships: [];
      };
      sms_alerts: {
        Row: {
          bus_id: string;
          created_at: string;
          id: string;
          phone_hash: string;
          route: string | null;
          status: string;
          stop_id: string | null;
          stop_name: string | null;
          threshold_min: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bus_id: string;
          created_at?: string;
          id?: string;
          phone_hash: string;
          route?: string | null;
          status?: string;
          stop_id?: string | null;
          stop_name?: string | null;
          threshold_min?: number;
          updated_at?: string;
        };
        Update: {
          bus_id?: string;
          created_at?: string;
          id?: string;
          phone_hash?: string;
          route?: string | null;
          status?: string;
          stop_id?: string | null;
          stop_name?: string | null;
          threshold_min?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      sms_sessions: {
        Row: {
          created_at: string;
          expires_at: string;
          id: string;
          lang: string;
          last_buses: Json | null;
          phone_hash: string;
          route: string | null;
          stop_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string;
          id?: string;
          lang?: string;
          last_buses?: Json | null;
          phone_hash: string;
          route?: string | null;
          stop_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          id?: string;
          lang?: string;
          last_buses?: Json | null;
          phone_hash?: string;
          route?: string | null;
          stop_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_logs: {
        Row: {
          bus_reg: string | null;
          distance_km: number | null;
          driver_id: string | null;
          ended_at: string | null;
          fuel_liters: number | null;
          id: string;
          passengers_est: number | null;
          roster_id: string | null;
          route: string | null;
          started_at: string;
        };
        ComputedFields: never;
        Insert: {
          bus_reg?: string | null;
          distance_km?: number | null;
          driver_id?: string | null;
          ended_at?: string | null;
          fuel_liters?: number | null;
          id?: string;
          passengers_est?: number | null;
          roster_id?: string | null;
          route?: string | null;
          started_at?: string;
        };
        Update: {
          bus_reg?: string | null;
          distance_km?: number | null;
          driver_id?: string | null;
          ended_at?: string | null;
          fuel_liters?: number | null;
          id?: string;
          passengers_est?: number | null;
          roster_id?: string | null;
          route?: string | null;
          started_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trip_logs_roster_id_fkey";
            columns: ["roster_id"];
            isOneToOne: false;
            referencedRelation: "roster";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      public_buses: {
        Row: {
          capacity: number | null;
          health_score: number | null;
          reg_no: string | null;
          route: string | null;
          status: string | null;
        };
        ComputedFields: never;
        Insert: {
          capacity?: number | null;
          health_score?: number | null;
          reg_no?: string | null;
          route?: string | null;
          status?: string | null;
        };
        Update: {
          capacity?: number | null;
          health_score?: number | null;
          reg_no?: string | null;
          route?: string | null;
          status?: string | null;
        };
        Relationships: [];
      };
      public_drivers: {
        Row: {
          id: string | null;
          name: string | null;
          rating: number | null;
          role: string | null;
          status: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string | null;
          name?: string | null;
          rating?: number | null;
          role?: string | null;
          status?: string | null;
        };
        Update: {
          id?: string | null;
          name?: string | null;
          rating?: number | null;
          role?: string | null;
          status?: string | null;
        };
        Relationships: [];
      };
      public_incident_reports: {
        Row: {
          bus_id: string | null;
          created_at: string | null;
          id: string | null;
          kind: string | null;
          status: string | null;
          stop_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          bus_id?: string | null;
          created_at?: string | null;
          id?: string | null;
          kind?: string | null;
          status?: string | null;
          stop_id?: string | null;
        };
        Update: {
          bus_id?: string | null;
          created_at?: string | null;
          id?: string | null;
          kind?: string | null;
          status?: string | null;
          stop_id?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      driver_end_shift: { Args: { _roster_id: string }; Returns: number };
      driver_start_shift: { Args: { _roster_id: string }; Returns: string };
      link_driver_account: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: {
      app_role: "admin" | "dispatcher" | "viewer";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "dispatcher", "viewer"],
    },
  },
} as const;
