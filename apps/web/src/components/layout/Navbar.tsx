import { requireSession } from "@/lib/auth";
import { NavbarView } from "./NavbarView";

export async function Navbar() {
  const session = await requireSession();
  const user = session?.user;

  return (
    <NavbarView
      user={
        user
          ? { name: user.name || user.email || "Tài khoản của bạn", role: user.role }
          : null
      }
    />
  );
}
