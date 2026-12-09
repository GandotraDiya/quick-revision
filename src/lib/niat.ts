/**
 * Students sign in with their NIAT ID. Behind the scenes their sign-in email is
 * "<niat id in lowercase>@students.quickrevision.app" and their password is the NIAT ID.
 * Keep STUDENT_EMAIL_DOMAIN in step with api/student-login.ts.
 */
export const STUDENT_EMAIL_DOMAIN = "students.quickrevision.app";

/** Spaces removed, upper case: " n26ap03a001 " → "N26AP03A001". */
export function normaliseNiatId(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

/** Letters, digits and dashes, 3–40 characters (the same rule as the roster table). */
export function isNiatId(value: string): boolean {
  return /^[A-Z0-9-]{3,40}$/.test(value);
}

export function studentEmail(niatId: string): string {
  return `${normaliseNiatId(niatId).toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;
}

/** True for a sign-in made by the NIAT ID login (no real inbox behind it). */
export function isStudentEmail(email: string | null | undefined): boolean {
  return Boolean(email && email.toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`));
}
