import { archiveAccess } from "@/lib/archive/access";

// Members mode: send the visitor to Discord to confirm they are in the server.
export async function GET(request: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (archiveAccess() !== "members" || !clientId) return new Response("Not found", { status: 404 });
  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const authorize = new URL("https://discord.com/oauth2/authorize");
  authorize.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: `${origin}/archive/callback`,
    scope: "identify guilds.members.read",
    state,
    prompt: "none",
  }).toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.toString(),
      "Set-Cookie": `ts_archive_state=${state}; Path=/archive; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
