import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getUpdateImage, getUpdateVideo, isMedia } from "@/lib/hifi/updateImages";

type Context = { params: Promise<{ id: string; index: string }> };

// ?video serves a video attachment's playable file; without it, a still image.
export async function GET(request: Request, { params }: Context) {
  const { id, index } = await params;
  if (!/^[a-f\d]{24}$/i.test(id) || !/^(0|[1-9]\d*)$/.test(index)) {
    return new Response(null, { status: 404 });
  }
  if (!process.env.MONGODB_URI || !process.env.DISCORD_BOT_TOKEN) {
    return new Response(null, { status: 503 });
  }

  try {
    const { connectDB } = await import("@/lib/db");
    const { db } = await connectDB();
    const post = await db?.collection("company_updates").findOne(
      { _id: new Types.ObjectId(id), deleted_at: null, "author.bot": false },
      { projection: { "attachments.url": 1, "attachments.content_type": 1 } },
    );
    const attachment = post?.attachments?.[Number(index)];
    if (!attachment || !isMedia(attachment)) return new Response(null, { status: 404 });

    const video = new URL(request.url).searchParams.has("video");
    if (video && !attachment.content_type?.startsWith("video/")) return new Response(null, { status: 404 });
    const url = await (video ? getUpdateVideo : getUpdateImage)(attachment.url);
    return NextResponse.redirect(url, {
      status: 307,
      headers: { "Cache-Control": "public, max-age=900, s-maxage=3600" },
    });
  } catch {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
