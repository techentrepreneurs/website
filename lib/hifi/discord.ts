import "server-only";

/** Asks Discord's API as the bot, waiting and asking again when it says "slow down". */
export async function askDiscord(path: string, body?: object) {
  const ask = () => fetch("https://discord.com/api/v10" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bot " + process.env.DISCORD_BOT_TOKEN, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });
  let response = await ask();
  for (let tries = 0; response.status === 429 && tries < 4; tries++) {
    const wait = Number(response.headers.get("retry-after")) || 1;
    if (wait > 3) break;
    await new Promise((resolve) => setTimeout(resolve, (wait + Math.random() * 0.5) * 1000));
    response = await ask();
  }
  return response;
}
