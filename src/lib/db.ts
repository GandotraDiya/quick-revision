/**
 * Row shapes for the Supabase tables and views created by supabase-setup.sql. Names match the database
 * exactly. `user_id` columns default to auth.uid() in the database, so the client never sends them.
 */

/** An admin sees only their own university; a super admin sees and manages everything. */
export type Role = "student" | "admin" | "super_admin";

/** True for anyone who can open the admin dashboard. */
export function isAdminRole(role: Role | null | undefined): boolean {
  return role === "admin" || role === "super_admin";
}

export const ROLE_LABEL: Record<Role, string> = { student: "Student", admin: "Admin", super_admin: "Super admin" };

export type University = { id: string; name: string; created_at: string };

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  roll_no: string;
  /** Empty ("") for a student with no university; the database stores null. */
  university: string;
  /** Old accounts only: new sign-ups give a batch year instead. */
  college: string | null;
  /** Year the student's batch started, e.g. "2025". Null on accounts made before it was asked. */
  batch: string | null;
  section: string | null;
  role: Role;
  created_at: string;
};

export type ProfileInput = Pick<Profile, "full_name" | "email" | "roll_no" | "university"> & { batch: string; section: string };

export type ViewSession = {
  id: string;
  user_id: string;
  subject_id: string;
  topic_id: string;
  concept_id: string | null;
  page_path: string;
  started_at: string;
  last_seen_at: string;
  active_seconds: number;
};

export type McqAttempt = {
  id: string;
  user_id: string;
  subject_id: string;
  topic_id: string;
  concept_id: string | null;
  question_key: string;
  chosen: string;
  is_correct: boolean;
  created_at: string;
};

export type HelpRequest = {
  id: string;
  user_id: string;
  subject_id: string;
  topic_id: string;
  concept_id: string | null;
  page_path: string;
  message: string;
  status: "open" | "resolved";
  created_at: string;
};

/** Used by the sign-up dropdown only until the universities table has loaded (or if it can't load). */
export const UNIVERSITIES = ["JOY University", "Malla Reddy University"];

/** The database caps one view session at 4 hours of active time. */
export const MAX_SESSION_SECONDS = 14400;
