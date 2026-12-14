"use server";

import {
  ref,
  set,
  get,
  runTransaction,
  serverTimestamp,
  type DatabaseReference,
} from "firebase/database";
import db from "./FirebaseLib";

async function setRoomValue(
  roomData: object,
  roomref: DatabaseReference,
): Promise<void> {
  await set(roomref, roomData);
}

export async function CreateRoomAction(
  roomId: string,
  user: string,
): Promise<string> {
  let newid = roomId;
  const roomRef = ref(db, `rooms/${roomId}`);
  try {
    const snapshot = await get(roomRef);
    if (snapshot.exists()) {
      const val = snapshot.val();
      const existingUsers: string[] = val.Users || val.users || [];
      if (existingUsers.includes(user)) {
        newid = "DONTGO";
      }
    } else {
      await setRoomValue(
        {
          videoId: "ANkxRGvl1VY",
          isPlaying: true,
          timestamp: 0,
          lastUpdated: serverTimestamp(),
          version: 1,
          updatedBy: "init",
          Users: [user],
        },
        roomRef,
      );
    }
  } catch (error) {
    console.error(error);
  }
  return newid;
}

export async function adduser(roomId: string, user: string) {
  const normalizedUser = user.trim();
  if (!normalizedUser) return;

  const roomRef = ref(db, `rooms/${roomId}`);
  try {
    await runTransaction(roomRef, (currentData: unknown) => {
      if (typeof currentData !== "object" || currentData === null) {
        return;
      }

      const currentRoom = currentData as Record<string, unknown>;
      const users = Array.isArray(currentRoom.Users)
        ? currentRoom.Users.filter(
            (existingUser): existingUser is string =>
              typeof existingUser === "string",
          )
        : [];
      if (users.includes(normalizedUser)) return currentRoom;

      return {
        ...currentRoom,
        Users: [...users, normalizedUser],
      };
    });
  } catch (error) {
    console.error("Failed to add user to room:", error);
    throw error;
  }
}

export async function removeUser(roomId: string, user: string) {
  const roomRef = ref(db, `rooms/${roomId}`);
  try {
    await runTransaction(roomRef, (currentData: unknown) => {
      if (typeof currentData === "object" && currentData !== null) {
        const currentRoom = currentData as Record<string, unknown>;
        const users = Array.isArray(currentRoom.Users) ? currentRoom.Users : [];
        return {
          ...currentRoom,
          Users: users.filter((existingUser) => existingUser !== user),
        };
      }
      return currentData;
    });
  } catch (error) {
    console.error("Failed to remove user securely:", error);
    throw error;
  }
}
