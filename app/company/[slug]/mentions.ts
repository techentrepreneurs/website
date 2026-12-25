import mongoose from "mongoose";
import { mentionIds } from "./discordMarkup";

const { Long } = mongoose.mongo;
type Db = NonNullable<typeof mongoose.connection.db>;

/**
 * Names for the user and channel mentions in these posts, keyed "@id" and "#id".
 * Users come from member introductions, post authors and channel owners;
 * channels from company channels.
 * Runs only when a post mentions someone.
 */
export async function mentionLabels(db: Db, contents: string[]) {
  const { users, channels } = mentionIds(contents);
  const labels: Record<string, string> = {};
  if (!users.length && !channels.length) return labels;

  const userIds = users.map((id) => Long.fromString(id));
  const channelIds = channels.map((id) => Long.fromString(id));

  const [intros, authors, owners, channelDocs] = await Promise.all([
    users.length
      ? db
          .collection("introductions")
          .aggregate<{ _id: unknown; name: string }>([
            { $match: { user_id: { $in: userIds }, display_name: { $type: "string", $ne: "" } } },
            { $sort: { timestamp: -1 } },
            { $group: { _id: "$user_id", name: { $first: "$display_name" } } },
          ])
          .toArray()
      : [],
    users.length
      ? db
          .collection("company_updates")
          .aggregate<{ _id: unknown; name: string }>([
            { $match: { "author.id": { $in: userIds } } },
            { $sort: { created_at: -1 } },
            { $group: { _id: "$author.id", name: { $first: "$author.display_name" } } },
          ])
          .toArray()
      : [],
    users.length
      ? db
          .collection("company_channels")
          .find({ owner_ids: { $size: 1 }, "owner_ids.0": { $in: userIds } })
          .project<{ owner_ids: unknown[]; owner_display_name: string }>({
            owner_ids: 1,
            owner_display_name: 1,
          })
          .toArray()
      : [],
    channels.length
      ? db
          .collection("company_channels")
          .find({ channel_id: { $in: channelIds } })
          .project<{ channel_id: unknown; channel_name: string }>({ channel_id: 1, channel_name: 1 })
          .toArray()
      : [],
  ]);

  for (const intro of intros) labels[`@${String(intro._id)}`] = intro.name;
  for (const owner of owners) labels[`@${String(owner.owner_ids[0])}`] = owner.owner_display_name;
  for (const author of authors) labels[`@${String(author._id)}`] = author.name;
  for (const channel of channelDocs) labels[`#${String(channel.channel_id)}`] = channel.channel_name;
  return labels;
}
