import { redirect } from "next/navigation";
import { requireAdminSession } from "./auth";

/**
 * Sends everyone but admins away. Every admin page calls it before loading data: the layout is not
 * run again when moving between pages, so its own check is not enough.
 */
export async function requireAdminPage(): Promise<void> {
  if (!(await requireAdminSession())) redirect("/dashboard");
}
