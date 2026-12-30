import type { UserRole } from "@happywed/database";

/**
 * The sign-in token keeps the role the user had when it was issued. The admin role is therefore
 * read again from the database, so an account that lost it cannot use it until the token expires.
 */
export async function resolveCurrentRole(
  user: { id: string; role: UserRole },
  loadRole: (id: string) => Promise<UserRole | null>,
): Promise<UserRole> {
  if (user.role !== "ADMIN") return user.role;
  return (await loadRole(user.id)) ?? "USER";
}
