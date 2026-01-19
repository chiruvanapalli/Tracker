import { cookies } from "next/headers";

export type AuthUser = {
  id: string;
  role: "admin" | "member";
};

export async function getAuth(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("auth")?.value;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed?.id || !parsed?.role) return null;
      return { id: String(parsed.id), role: parsed.role };
    } catch {
      return null;
    }
  }

  const id = cookieStore.get("id")?.value;
  const role = cookieStore.get("role")?.value as AuthUser["role"] | undefined;
  if (!id || !role) return null;
  return { id, role };
}
