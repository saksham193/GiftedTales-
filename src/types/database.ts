export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      templates: {
        Row: {
          id: string;
          name: string;
          slug: string;
          occasion: "birthday" | "friendship" | "anniversary";
          description: string | null;
          thumbnail_url: string | null;
          default_config: Json;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          occasion: "birthday" | "friendship" | "anniversary";
          description?: string | null;
          thumbnail_url?: string | null;
          default_config?: Json;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          occasion?: "birthday" | "friendship" | "anniversary";
          description?: string | null;
          thumbnail_url?: string | null;
          default_config?: Json;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      gifts: {
        Row: {
          id: string;
          template_id: string | null;
          owner_id: string | null;
          slug: string;
          occasion: "birthday" | "friendship" | "anniversary";
          recipient_name: string;
          recipient_nickname: string | null;
          sender_name: string;
          status: "draft" | "published" | "archived";
          pin_hash: string | null;
          pin_required: boolean;
          builder_version: number;
          theme_config: Json;
          activation_at: string | null;
          expires_at: string | null;
          published_at: string | null;
          last_saved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          template_id?: string | null;
          owner_id?: string | null;
          slug: string;
          occasion: "birthday" | "friendship" | "anniversary";
          recipient_name: string;
          recipient_nickname?: string | null;
          sender_name: string;
          status?: "draft" | "published" | "archived";
          pin_hash?: string | null;
          pin_required?: boolean;
          builder_version?: number;
          theme_config?: Json;
          activation_at?: string | null;
          expires_at?: string | null;
          published_at?: string | null;
          last_saved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          template_id?: string | null;
          owner_id?: string | null;
          slug?: string;
          occasion?: "birthday" | "friendship" | "anniversary";
          recipient_name?: string;
          recipient_nickname?: string | null;
          sender_name?: string;
          status?: "draft" | "published" | "archived";
          pin_hash?: string | null;
          pin_required?: boolean;
          builder_version?: number;
          theme_config?: Json;
          activation_at?: string | null;
          expires_at?: string | null;
          published_at?: string | null;
          last_saved_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gifts_owner_id_fkey";
            columns: ["owner_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gifts_template_id_fkey";
            columns: ["template_id"];
            referencedRelation: "templates";
            referencedColumns: ["id"];
          },
        ];
      };
      gift_sections: {
        Row: {
          id: string;
          gift_id: string;
          section_type: string;
          title: string;
          section_order: number;
          is_enabled: boolean;
          content: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          gift_id: string;
          section_type: string;
          title: string;
          section_order: number;
          is_enabled?: boolean;
          content?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          gift_id?: string;
          section_type?: string;
          title?: string;
          section_order?: number;
          is_enabled?: boolean;
          content?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gift_sections_gift_id_fkey";
            columns: ["gift_id"];
            referencedRelation: "gifts";
            referencedColumns: ["id"];
          },
        ];
      };
      media: {
        Row: {
          id: string;
          gift_id: string;
          media_type: "image" | "audio" | "voice-note" | "video";
          storage_path: string;
          caption: string | null;
          alt_text: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          gift_id: string;
          media_type: "image" | "audio" | "voice-note" | "video";
          storage_path: string;
          caption?: string | null;
          alt_text?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          gift_id?: string;
          media_type?: "image" | "audio" | "voice-note" | "video";
          storage_path?: string;
          caption?: string | null;
          alt_text?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "media_gift_id_fkey";
            columns: ["gift_id"];
            referencedRelation: "gifts";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
