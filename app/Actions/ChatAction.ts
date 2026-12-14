import {
  onValue,
  orderByKey,
  push,
  query,
  ref,
  serverTimestamp,
  set,
} from "firebase/database";
import db from "./FirebaseLib";
import { useEffect, useState } from "react";

export interface ChatMessage {
  id: string;
  sender: string;
  msg: string;
  timestamp?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatMessage(
  value: unknown,
): value is Omit<ChatMessage, "id"> {
  return (
    isRecord(value) &&
    typeof value.sender === "string" &&
    value.sender.trim().length > 0 &&
    typeof value.msg === "string" &&
    value.msg.trim().length > 0 &&
    (value.timestamp === undefined ||
      (typeof value.timestamp === "number" &&
        Number.isFinite(value.timestamp)))
  );
}

export async function Postmsg(msg: string, roomId: string, user: string) {
  const trimmedMessage = msg.trim();
  const trimmedUser = user.trim();
  if (!trimmedMessage || !trimmedUser) return;

  const chatRef = ref(db, `rooms/${roomId}/chat`);
  const messageRef = push(chatRef);
  if (!messageRef.key) {
    throw new Error("Unable to create a unique chat message ID.");
  }

  await set(messageRef, {
    msg: trimmedMessage,
    sender: trimmedUser,
    timestamp: serverTimestamp(),
  });
}

export function Getmsg(roomId: string) {
  const [roomData, setRoomData] = useState<{
    roomId: string;
    messages: ChatMessage[] | null;
  } | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const messagesQuery = query(
      ref(db, `rooms/${roomId}/chat`),
      orderByKey(),
    );

    const unsubscribe = onValue(
      messagesQuery,
      (snapshot) => {
        if (snapshot.exists()) {
          const messages: ChatMessage[] = [];
          snapshot.forEach((child) => {
            const value: unknown = child.val();
            if (child.key && isChatMessage(value)) {
              messages.push({
                id: child.key,
                sender: value.sender,
                msg: value.msg,
                ...(value.timestamp === undefined
                  ? {}
                  : { timestamp: value.timestamp }),
              });
            }
          });
          setRoomData({ roomId, messages });
        } else {
          setRoomData({ roomId, messages: null });
        }
      },
      (error) => {
        console.error("Error fetching realtime data:", error);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return {
    dataObject: roomData?.roomId === roomId ? roomData.messages : null,
  };
}
