"use client";

import {
  onDisconnect,
  onValue,
  ref,
  remove,
  serverTimestamp,
  set,
} from "firebase/database";
import db from "./FirebaseLib";

export function registerRoomPresence(
  roomId: string,
  clientId: string,
  user: string,
): () => void {
  const presenceRef = ref(db, `rooms/${roomId}/presence/${clientId}`);
  const connectedRef = ref(db, ".info/connected");
  let disposed = false;

  const unsubscribe = onValue(connectedRef, (snapshot) => {
    if (snapshot.val() !== true) return;

    void onDisconnect(presenceRef)
      .remove()
      .then(() => {
        if (disposed) return;
        return set(presenceRef, {
          user,
          connectedAt: serverTimestamp(),
        });
      })
      .catch((error: unknown) => {
        console.error("Failed to register room presence:", error);
      });
  });

  return () => {
    disposed = true;
    unsubscribe();
    void onDisconnect(presenceRef)
      .cancel()
      .then(() => remove(presenceRef))
      .catch((error: unknown) => {
        console.error("Failed to remove room presence:", error);
      });
  };
}
