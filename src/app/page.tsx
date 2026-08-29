import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  let user = null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("agribazzer_token");
    if (token?.value) {
      user = await verifyToken(token.value);
    }
  } catch {
    // no user
  }

  return <HomeClient user={user} />;
}
