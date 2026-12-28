// Describes the database to TypeScript, so typing a wrong column name is an
// error in the editor. Taken from Supabase's generated types; update this file
// whenever a migration changes the tables.

export type ApplicationStatus = "no_response" | "got_response" | "declined" | "accepted";
export type WorkType = "on_site" | "hybrid" | "remote";

type ApplicationRow = {
  id: string;
  user_id: string;
  company: string;
  position: string;
  date_applied: string;
  status: ApplicationStatus;
  location: string | null;
  work_type: WorkType | null;
  allowance: string | null;
  source: string | null;
  job_link: string | null;
  contact_name: string | null;
  contact_email: string | null;
  interview_date: string | null;
  follow_up_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type StatusHistoryRow = {
  id: string;
  application_id: string;
  user_id: string;
  status: ApplicationStatus;
  changed_at: string;
};

export type Database = {
  public: {
    Tables: {
      applications: {
        Row: ApplicationRow;
        Insert: Partial<ApplicationRow> &
          Pick<ApplicationRow, "company" | "position" | "date_applied">;
        Update: Partial<ApplicationRow>;
        Relationships: [];
      };
      status_history: {
        Row: StatusHistoryRow;
        // The database writes this table by itself.
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "status_history_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: { keep_alive: { Args: never; Returns: string } };
    Enums: { application_status: ApplicationStatus; work_type: WorkType };
    CompositeTypes: Record<never, never>;
  };
};
