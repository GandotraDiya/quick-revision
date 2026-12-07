import { useSyncExternalStore } from "react";
import { UNIVERSITIES } from "./db";
import { supabase } from "./supabase";

/**
 * The university names for the sign-up dropdown, from the universities table the super admin manages.
 * Loaded once per page load; until then (or if the table can't be read) the built-in list is used.
 */

let names: string[] = UNIVERSITIES;
let started = false;
const listeners = new Set<() => void>();

export async function refreshUniversityNames() {
  if (!supabase) return;
  const { data, error } = await supabase.from("universities").select("name").order("name");
  if (error || !data?.length) return;
  names = data.map((row: { name: string }) => row.name);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void refreshUniversityNames();
  }
  return () => listeners.delete(listener);
}

export function useUniversityNames(): string[] {
  return useSyncExternalStore(subscribe, () => names);
}
