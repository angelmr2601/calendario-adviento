import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";

/** Identity for the editor and server-side preview. Never accept an ID from the browser. */
export async function isAdmin(): Promise<boolean> {
  const adminUserId = process.env.ADMIN_USER_ID;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!adminUserId || !url || !publishableKey) return false;

  const cookieStore = await cookies();
  const client = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // A Server Component cannot write cookies. The browser Supabase
          // client refreshes its own tokens; Route Handlers can write them.
        }
      },
    },
  });
  const { data: { user }, error } = await client.auth.getUser();
  return !error && user?.id === adminUserId;
}

export function isLocalDevelopment(host: string) {
  return process.env.NODE_ENV === "development" &&
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
}

export async function canUseAdmin(request: NextRequest, modifying = false) {
  const host = request.headers.get("host") || "";
  const allowed = isLocalDevelopment(host) || await isAdmin();
  if (!allowed) return false;
  if (!modifying) return true;

  // Guard against cross-site form submission / CSRF.
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const source = new URL(origin);
    const target = request.nextUrl;
    return source.host === host &&
      source.protocol === target.protocol;
  } catch {
    return false;
  }
}

/** Server-only preview authorization: a query parameter alone is never enough. */
export async function canPreview(host: string, value?: string) {
  if (value !== "true") return false;
  return isLocalDevelopment(host) || await isAdmin();
}
