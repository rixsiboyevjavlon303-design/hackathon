import { getSession } from "@/lib/session";
import { HeaderClient } from "./header-client";

export async function Header() {
  const user = await getSession();
  return <HeaderClient user={user} />;
}
