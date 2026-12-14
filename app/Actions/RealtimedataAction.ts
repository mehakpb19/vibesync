"use client";

import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import db from "@/app/Actions/FirebaseLib";
import { useRouter } from "next/navigation";

export interface RoomData {
  [key: string]: unknown;
  videoId?: string;
  isPlaying?: boolean;
  timestamp?: number;
  lastUpdated?: number;
  version?: number;
  updatedBy?: string;
  Users?: string[];
  presence?: Record<string, unknown>;
}

interface RoomSnapshot {
  roomId: string;
  dataObject: RoomData | null;
}

export default function useRealtimeData(roomId: string) {
  const router = useRouter();
  const [roomSnapshot, setRoomSnapshot] = useState<RoomSnapshot | null>(null);
  const [serverTimeOffsetMs, setServerTimeOffsetMs] = useState(0);
  const [serverTimeOffsetReady, setServerTimeOffsetReady] = useState(false);

  useEffect(() => {
    if (!roomId) return;

    const dbRef = ref(db, `rooms/${roomId}`);
    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setRoomSnapshot({ roomId, dataObject: null });
          router.replace("/");
          return;
        }

        const value: unknown = snapshot.val();
        if (typeof value !== "object" || value === null || Array.isArray(value)) {
          console.error(`Invalid room data received for room "${roomId}".`);
          setRoomSnapshot({ roomId, dataObject: null });
          return;
        }

        setRoomSnapshot({
          roomId,
          dataObject: { ...(value as Record<string, unknown>) },
        });
      },
      (error) => {
        console.error("Error fetching realtime data:", error);
        setRoomSnapshot({ roomId, dataObject: null });
      },
    );

    return () => {
      unsubscribe();
    };
  }, [roomId, router]);

  useEffect(() => {
    const offsetRef = ref(db, ".info/serverTimeOffset");
    const unsubscribe = onValue(
      offsetRef,
      (snapshot) => {
        const value: unknown = snapshot.val();
        if (typeof value === "number" && Number.isFinite(value)) {
          setServerTimeOffsetMs(value);
        } else {
          console.error("Invalid Firebase server time offset received:", value);
        }
        setServerTimeOffsetReady(true);
      },
      (error) => {
        console.error("Error fetching Firebase server time offset:", error);
        setServerTimeOffsetReady(true);
      },
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const isCurrentRoom = roomSnapshot?.roomId === roomId;
  const dataObject = isCurrentRoom ? roomSnapshot.dataObject : null;
  const loading = Boolean(roomId && !isCurrentRoom);

  return {
    dataObject,
    loading,
    serverTimeOffsetMs,
    serverTimeOffsetReady,
  };
}
