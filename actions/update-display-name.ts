"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { LEADERBOARD_NAMES_TAG, LEADERBOARD_TAG } from "@/lib/leaderboard";

// Letters (any language), spaces, apostrophes, dots and hyphens. The board shows "First L.".
const NAME = /^[\p{L}][\p{L}\p{M} .'-]*$/u;

export type NameResult = { ok: true } | { ok: false; error: string };

function validateName(first: string, last: string): string | null {
  if (!first) return "First name is required.";
  if (first.length > 24) return "First name can be at most 24 characters.";
  if (last.length > 40) return "Last name can be at most 40 characters.";
  if (!NAME.test(first) || (last && !NAME.test(last))) return "Use letters, spaces, apostrophes, dots or hyphens only.";
  return null;
}

// Changes the signed-in learner's own name in Clerk (never anyone else's) and refreshes the leaderboards.
export async function updateDisplayName(firstName: string, lastName: string): Promise<NameResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "Please sign in again." };

  const first = String(firstName ?? "").trim().replace(/\s+/g, " ");
  const last = String(lastName ?? "").trim().replace(/\s+/g, " ");
  const invalid = validateName(first, last);
  if (invalid) return { ok: false, error: invalid };

  try {
    const client = await clerkClient();
    await client.users.updateUser(userId, { firstName: first, lastName: last });
  } catch (e) {
    console.error("[profile] name update failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: "Couldn't save your name. Please try again." };
  }
  revalidateTag(LEADERBOARD_NAMES_TAG, { expire: 0 });
  revalidateTag(LEADERBOARD_TAG, { expire: 0 });
  revalidatePath("/dashboard");
  return { ok: true };
}
