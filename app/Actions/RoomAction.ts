"use server";

import {
  ref,
  set,
  get,
  serverTimestamp,
} from "firebase/database";
import db from "./FirebaseLib";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasActiveUser(presence: unknown, user: string): boolean {
  if (!isRecord(presence)) return false;

  return Object.values(presence).some(
    (entry) => isRecord(entry) && entry.user === user,
  );
}

export async function CreateRoomAction(
  roomId: string,
  user: string,
): Promise<string> {
  const normalizedUser = user.trim();
  if (!normalizedUser) {
    throw new Error("A display name is required.");
  }

  let newid = roomId;
  const roomRef = ref(db, `rooms/${roomId}`);
  try {
    const snapshot = await get(roomRef);
    if (snapshot.exists()) {
      const val = snapshot.val();
      if (isRecord(val) && hasActiveUser(val.presence, normalizedUser)) {
        newid = "DONTGO";
      }
    } else {
      await set(roomRef, {
        videoId: "ANkxRGvl1VY",
        isPlaying: true,
        timestamp: 0,
        lastUpdated: serverTimestamp(),
        version: 1,
        updatedBy: "init",
      });
    }
  } catch (error) {
    console.error("Failed to check room presence:", error);
    throw error;
  }
  return newid;
}
