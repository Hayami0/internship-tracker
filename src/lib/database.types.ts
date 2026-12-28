// Describes the database to TypeScript, so typing a wrong column name is an
// error in the editor. Taken from Supabase's generated types; update this file
// whenever a migration changes the tables.

import type { Check } from "./checks";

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
  checks: Check[];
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

type FollowUpRow = {
  id: string;
  application_id: string;
  user_id: string;
  sent_on: string;
  created_at: string;
};

export type SavedJobRow = {
  id: string;
  user_id: string;
  company: string;
  position: string;
  job_link: string | null;
  closes_on: string | null;
  checks: Check[];
  created_at: string;
};

export type InterviewNoteRow = {
  id: string;
  application_id: string;
  user_id: string;
  held_on: string;
  questions: string | null;
  answers: string | null;
  improve: string | null;
  created_at: string;
};

type SettingsRow = {
  user_id: string;
  weekly_goal: number | null;
  placement_deadline: string | null;
};

export type Invite = {
  created_at: string;
  expires_at: string;
  used_at: string | null;
  used_email: string | null;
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
      follow_ups: {
        Row: FollowUpRow;
        Insert: Pick<FollowUpRow, "application_id" | "sent_on">;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "follow_ups_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
        ];
      };
      interview_notes: {
        Row: InterviewNoteRow;
        Insert: Partial<InterviewNoteRow> & Pick<InterviewNoteRow, "application_id" | "held_on">;
        Update: Partial<InterviewNoteRow>;
        Relationships: [
          {
            foreignKeyName: "interview_notes_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_jobs: {
        Row: SavedJobRow;
        Insert: Partial<SavedJobRow> & Pick<SavedJobRow, "company" | "position">;
        Update: Partial<SavedJobRow>;
        Relationships: [];
      };
      settings: {
        Row: SettingsRow;
        Insert: Partial<SettingsRow>;
        Update: Partial<SettingsRow>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      keep_alive: { Args: never; Returns: string };
      // Empty when the saved job is already gone.
      apply_to_saved_job: { Args: { job: string; applied: string }; Returns: string | null };
      is_owner: { Args: never; Returns: boolean };
      create_invite: { Args: never; Returns: string };
      list_invites: { Args: never; Returns: Invite[] };
    };
    Enums: { application_status: ApplicationStatus; work_type: WorkType };
    CompositeTypes: Record<never, never>;
  };
};
