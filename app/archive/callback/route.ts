import { cookies } from "next/headers";
import { archiveAccess, GUILD_ID, memberRoleIds, SESSION_COOKIE, signSession } from "@/lib/archive/access";

// Members mode: Discord sends the visitor back here. Let them in only if they
// are in the server with a verified role, then remember them in a signed cookie.
export async function GET(request: Request) {
  if (archiveAccess() !== "members") return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const store = await cookies();
  const back = (result: string) => Response.redirect(`${url.origin}/archive${result ? `?signin=${result}` : ""}`, 302);
  if (!url.searchParams.get("code") || url.searchParams.get("state") !== store.get("ts_archive_state")?.value) {
    return back("failed");
  }
  store.delete("ts_archive_state");

  const token = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID ?? "",
      client_secret: process.env.DISCORD_CLIENT_SECRET ?? "",
      grant_type: "authorization_code",
      code: url.searchParams.get("code")!,
      redirect_uri: `${url.origin}/archive/callback`,
    }),
  }).then((r) => (r.ok ? r.json() : null));
  if (!token?.access_token) return back("failed");

  const member = await fetch(`https://discord.com/api/v10/users/@me/guilds/${GUILD_ID}/member`, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  }).then((r) => (r.ok ? r.json() : null));
  const roles: string[] = member?.roles ?? [];
  const required = memberRoleIds();
  if (!member?.user?.id || (required.length && !roles.some((role) => required.includes(role)))) {
    return back("denied");
  }

  const session = await signSession(member.user.id);
  store.set(SESSION_COOKIE, session.value, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: session.maxAge });
  return back("");
}
