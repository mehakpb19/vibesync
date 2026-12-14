"use client";

import { ref, runTransaction, serverTimestamp } from "firebase/database";
import db from "./FirebaseLib";

interface PlaybackPatch {
  videoId?: string;
  isPlaying: boolean;
  timestamp: number;
}

interface PlaybackWriteWaiter {
  resolve: () => void;
  reject: (error: unknown) => void;
}

interface PendingPlaybackWrite {
  roomId: string;
  patch: PlaybackPatch;
  waiters: PlaybackWriteWaiter[];
}

let playbackClientId: string | null = null;
let playbackWriteInFlight = false;
let pendingPlaybackWrite: PendingPlaybackWrite | null = null;

export function getPlaybackClientId(): string {
  if (playbackClientId === null) {
    playbackClientId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }
  return playbackClientId;
}

async function commitPlaybackState(roomId: string, patch: PlaybackPatch) {
  const roomRef = ref(db, `rooms/${roomId}`);
  const clientId = getPlaybackClientId();
  const timestamp = Number.isFinite(patch.timestamp)
    ? Math.max(0, patch.timestamp)
    : 0;

  const result = await runTransaction(
    roomRef,
    (currentData: unknown) => {
      if (typeof currentData !== "object" || currentData === null) {
        return;
      }

      const currentRoom = currentData as Record<string, unknown>;
      const currentVersion = currentRoom.version;
      const version =
        typeof currentVersion === "number" &&
        Number.isSafeInteger(currentVersion) &&
        currentVersion >= 0
          ? currentVersion + 1
          : 1;

      return {
        ...currentRoom,
        ...patch,
        timestamp,
        lastUpdated: serverTimestamp(),
        version,
        updatedBy: clientId,
      };
    },
    { applyLocally: false },
  );

  if (!result.committed) {
    throw new Error(`Playback update was not committed for room "${roomId}".`);
  }
}

async function flushPlaybackWrites(): Promise<void> {
  if (playbackWriteInFlight) return;
  playbackWriteInFlight = true;

  try {
    while (pendingPlaybackWrite) {
      const currentWrite = pendingPlaybackWrite;
      pendingPlaybackWrite = null;

      try {
        await commitPlaybackState(currentWrite.roomId, currentWrite.patch);
        currentWrite.waiters.forEach((waiter) => waiter.resolve());
      } catch (error) {
        currentWrite.waiters.forEach((waiter) => waiter.reject(error));
      }
    }
  } finally {
    playbackWriteInFlight = false;
    if (pendingPlaybackWrite) {
      void flushPlaybackWrites();
    }
  }
}

function writePlaybackState(
  roomId: string,
  patch: PlaybackPatch,
): Promise<void> {
  const writePromise = new Promise<void>((resolve, reject) => {
    if (pendingPlaybackWrite) {
      if (pendingPlaybackWrite.roomId === roomId) {
        pendingPlaybackWrite.patch = {
          ...pendingPlaybackWrite.patch,
          ...patch,
        };
      } else {
        const supersededError = new Error(
          "Playback update was superseded by an update for another room.",
        );
        pendingPlaybackWrite.waiters.forEach((waiter) =>
          waiter.reject(supersededError),
        );
        pendingPlaybackWrite = {
          roomId,
          patch,
          waiters: [],
        };
      }
      pendingPlaybackWrite.waiters.push({ resolve, reject });
    } else {
      pendingPlaybackWrite = {
        roomId,
        patch,
        waiters: [{ resolve, reject }],
      };
    }
  });

  void flushPlaybackWrites();
  return writePromise;
}

export function syncPlaybackState(
  roomId: string,
  isPlaying: boolean,
  timestamp: number,
): Promise<void> {
  return writePlaybackState(roomId, { isPlaying, timestamp });
}

export function updateVideoPlayback(
  roomId: string,
  videoId: string,
): Promise<void> {
  return writePlaybackState(roomId, {
    videoId,
    isPlaying: true,
    timestamp: 0,
  });
}
