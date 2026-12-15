"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import YouTube, {
  YouTubeEvent,
  YouTubePlayer,
  YouTubeProps,
} from "react-youtube";
import {
  getPlaybackClientId,
  syncPlaybackState,
} from "../Actions/PlayerSyncClient";

const PLAYER_STATES = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
};

const PENDING_REMOTE_FALLBACK_MS = 3500;
const TAP_CHECK_MS = 1500;
const TOGGLE_QUIET_MS = 300;
const SEEK_QUIET_MS = 600;
const MAX_WAIT_MS = 1500;

interface LocalIntent {
  kind: "toggle" | "seek";
  playing: boolean;
  time: number;
}

interface RoomPlaybackState {
  isPlaying: boolean;
  timestamp: number;
  lastUpdated: number;
  serverTimeOffsetMs: number;
}

interface PendingRemote {
  expectedPlaying: boolean;
  expectedTime: number;
  needsSeek: boolean;
  expiresAt: number;
}

interface PlayerSample {
  time: number;
  wallMs: number;
  state: number;
}

interface YoutubePlayerProps {
  roomid: string;
  videoId: string;
  timestamp: number;
  isPlaying: boolean;
  lastUpdated: number;
  version: number;
  updatedBy: string;
  serverTimeOffsetMs: number;
  serverTimeOffsetReady: boolean;
}

function getLoadedVideoId(player: YouTubePlayer): string {
  try {
    const url = new URL(player.getVideoUrl());
    return (
      url.searchParams.get("v") ??
      url.pathname.split("/").filter(Boolean).pop() ??
      ""
    );
  } catch {
    return "";
  }
}

export default function PersonalYouTubePlayer({
  roomid,
  videoId,
  timestamp,
  isPlaying,
  lastUpdated,
  version,
  updatedBy,
  serverTimeOffsetMs,
  serverTimeOffsetReady,
}: YoutubePlayerProps) {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const isReadyRef = useRef(false);
  const lastAppliedVersionRef = useRef(0);
  const pendingRemoteRef = useRef<PendingRemote | null>(null);
  const roomPlaybackRef = useRef<RoomPlaybackState>({
    isPlaying,
    timestamp,
    lastUpdated,
    serverTimeOffsetMs,
  });
  const localSeekWriteRef = useRef<{
    time: number;
    wallMs: number;
    isPlaying: boolean;
  } | null>(null);
  const queuedLocalIntentRef = useRef<LocalIntent | null>(null);
  const localIntentQuietTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const localIntentMaxTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const localIntentStartedAtRef = useRef<number | null>(null);
  const lastStableRef = useRef<PlayerSample>({
    time: timestamp,
    wallMs: 0,
    state: PLAYER_STATES.UNSTARTED,
  });
  const roomPlayingRef = useRef(isPlaying);
  const lastVideoIdRef = useRef(videoId);
  const videoSwitchingRef = useRef(false);
  const needsTapRef = useRef(false);
  const localSeekCandidateRef = useRef<PlayerSample | null>(null);
  const autoplayCheckTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const pauseIntentTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [playerReady, setPlayerReady] = useState(false);
  const [tapPromptVideoId, setTapPromptVideoId] = useState<string | null>(null);

  const opts: YouTubeProps["opts"] = useMemo(
    () => ({
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: isPlaying ? 1 : 0,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        iv_load_policy: 3,
        cc_load_policy: 0,
        fs: 1,
        playsinline: 1,
      },
    }),
    [isPlaying],
  );

  const cancelQueuedLocalIntent = useCallback(() => {
    if (localIntentQuietTimeoutRef.current) {
      clearTimeout(localIntentQuietTimeoutRef.current);
      localIntentQuietTimeoutRef.current = null;
    }
    if (localIntentMaxTimeoutRef.current) {
      clearTimeout(localIntentMaxTimeoutRef.current);
      localIntentMaxTimeoutRef.current = null;
    }
    localIntentStartedAtRef.current = null;
    queuedLocalIntentRef.current = null;
    localSeekCandidateRef.current = null;
  }, []);

  const getTargetTime = useCallback(
    (
      player: YouTubePlayer,
      roomState: RoomPlaybackState = roomPlaybackRef.current,
    ) => {
      const estimatedServerNow = Date.now() + roomState.serverTimeOffsetMs;
      let targetTime = roomState.timestamp;

      if (roomState.isPlaying && Number.isFinite(roomState.lastUpdated)) {
        targetTime += Math.max(
          0,
          (estimatedServerNow - roomState.lastUpdated) / 1000,
        );
      }

      targetTime = Math.max(0, targetTime);
      const duration = player.getDuration();
      if (Number.isFinite(duration) && duration > 0) {
        targetTime = Math.min(targetTime, duration);
      }

      return targetTime;
    },
    [],
  );

  const scheduleAutoplayCheck = useCallback(() => {
    if (autoplayCheckTimeoutRef.current) {
      clearTimeout(autoplayCheckTimeoutRef.current);
    }

    autoplayCheckTimeoutRef.current = setTimeout(() => {
      const player = playerRef.current;
      if (!player || !roomPlayingRef.current) return;

      const state = player.getPlayerState();
      if (
        state !== PLAYER_STATES.PLAYING &&
        state !== PLAYER_STATES.BUFFERING &&
        state !== PLAYER_STATES.ENDED
      ) {
        needsTapRef.current = true;
        setTapPromptVideoId(videoId);
      }
    }, TAP_CHECK_MS);
  }, [videoId]);

  const flushLocalIntent = useCallback(() => {
    const intent = queuedLocalIntentRef.current;
    cancelQueuedLocalIntent();
    if (!intent) return;

    const player = playerRef.current;
    if (!player || pendingRemoteRef.current || videoSwitchingRef.current) {
      return;
    }

    const state = player.getPlayerState();
    const currentTime = player.getCurrentTime() || 0;
    const playing =
      state === PLAYER_STATES.PLAYING
        ? true
        : state === PLAYER_STATES.PAUSED || state === PLAYER_STATES.ENDED
          ? false
          : intent.playing;
    const roomState = roomPlaybackRef.current;
    const targetTime = getTargetTime(player, roomState);

    if (
      playing === roomState.isPlaying &&
      Math.abs(currentTime - targetTime) <= 0.6
    ) {
      return;
    }

    const safeTime = Number.isFinite(currentTime)
      ? Math.max(0, currentTime)
      : 0;
    const localWrite = {
      time: safeTime,
      wallMs: Date.now(),
      isPlaying: playing,
    };
    localSeekWriteRef.current = localWrite;
    if (
      state === PLAYER_STATES.PLAYING ||
      state === PLAYER_STATES.PAUSED
    ) {
      lastStableRef.current = {
        time: safeTime,
        wallMs: localWrite.wallMs,
        state,
      };
    }

    void syncPlaybackState(roomid, playing, safeTime).catch(
      (error: unknown) => {
        if (localSeekWriteRef.current === localWrite) {
          localSeekWriteRef.current = null;
        }
        console.error("Failed to sync playback state:", error);
      },
    );
  }, [cancelQueuedLocalIntent, getTargetTime, roomid]);

  const queueLocalIntent = useCallback(
    (intent: LocalIntent) => {
      if (pendingRemoteRef.current || videoSwitchingRef.current) return;

      const now = Date.now();
      if (localIntentStartedAtRef.current === null) {
        localIntentStartedAtRef.current = now;
        localIntentMaxTimeoutRef.current = setTimeout(
          flushLocalIntent,
          MAX_WAIT_MS,
        );
      }

      queuedLocalIntentRef.current = intent;
      if (intent.kind === "seek") {
        localSeekCandidateRef.current = {
          time: intent.time,
          wallMs: now,
          state: playerRef.current?.getPlayerState() ?? PLAYER_STATES.UNSTARTED,
        };
      } else {
        localSeekCandidateRef.current = null;
      }

      if (localIntentQuietTimeoutRef.current) {
        clearTimeout(localIntentQuietTimeoutRef.current);
      }
      const quietMs =
        intent.kind === "seek" ? SEEK_QUIET_MS : TOGGLE_QUIET_MS;
      localIntentQuietTimeoutRef.current = setTimeout(
        flushLocalIntent,
        quietMs,
      );
    },
    [flushLocalIntent],
  );

  const settlePendingRemote = useCallback(
    (
      player: YouTubePlayer,
      state: number,
      currentTime: number,
      now: number,
    ) => {
      const pending = pendingRemoteRef.current;
      if (!pending) return false;

      if (now >= pending.expiresAt) {
        pendingRemoteRef.current = null;
        videoSwitchingRef.current = false;
        if (
          state === PLAYER_STATES.PLAYING ||
          state === PLAYER_STATES.PAUSED
        ) {
          lastStableRef.current = { time: currentTime, wallMs: now, state };
          localSeekWriteRef.current = null;
        }
        return false;
      }

      if (state === PLAYER_STATES.BUFFERING) return true;

      if (state === PLAYER_STATES.PLAYING && !pending.expectedPlaying) {
        player.pauseVideo();
        return true;
      }

      const reachedExpectedState = pending.expectedPlaying
        ? state === PLAYER_STATES.PLAYING
        : state === PLAYER_STATES.PAUSED ||
          state === PLAYER_STATES.CUED ||
          state === PLAYER_STATES.ENDED;
      const reachedExpectedTime =
        !pending.needsSeek ||
        Math.abs(currentTime - pending.expectedTime) <= 1.2;

      if (reachedExpectedState && reachedExpectedTime) {
        pendingRemoteRef.current = null;
        videoSwitchingRef.current = false;
        lastStableRef.current = {
          time: currentTime,
          wallMs: now,
          state: pending.expectedPlaying
            ? PLAYER_STATES.PLAYING
            : PLAYER_STATES.PAUSED,
        };
        localSeekWriteRef.current = null;
      }

      return true;
    },
    [],
  );

  const applyRemoteRoomState = useCallback(
    (player: YouTubePlayer | null = playerRef.current) => {
      if (!player || !isReadyRef.current || !serverTimeOffsetReady) return;

      const loadedVideoId = getLoadedVideoId(player);
      if (videoSwitchingRef.current && loadedVideoId !== videoId) return;
      if (loadedVideoId && loadedVideoId !== videoId) {
        videoSwitchingRef.current = true;
        return;
      }
      videoSwitchingRef.current = false;

      const currentVersion =
        Number.isSafeInteger(version) && version >= 0 ? version : 0;
      if (currentVersion <= lastAppliedVersionRef.current) {
        return;
      }

      lastAppliedVersionRef.current = currentVersion;
      const now = Date.now();
      const targetTime = getTargetTime(player);
      const state = player.getPlayerState();
      const duration = player.getDuration();

      if (
        state === PLAYER_STATES.ENDED &&
        (duration <= 0 || targetTime >= duration - 0.6)
      ) {
        pendingRemoteRef.current = null;
        roomPlayingRef.current = isPlaying;
        needsTapRef.current = false;
        return;
      }

      if (updatedBy === getPlaybackClientId()) {
        roomPlayingRef.current = isPlaying;
        const currentTime = player.getCurrentTime() || 0;
        const needsSeek = Math.abs(currentTime - targetTime) > 0.6;
        if (isPlaying) {
          if (needsSeek) {
            player.seekTo(targetTime, true);
          }
          if (
            state !== PLAYER_STATES.PLAYING &&
            state !== PLAYER_STATES.BUFFERING
          ) {
            player.playVideo();
          }
          scheduleAutoplayCheck();
        }
        const reachedExpectedState = isPlaying
          ? state === PLAYER_STATES.PLAYING
          : state === PLAYER_STATES.PAUSED ||
            state === PLAYER_STATES.CUED ||
            state === PLAYER_STATES.ENDED;
        const reachedExpectedTime = Math.abs(currentTime - targetTime) <= 1.2;

        if (
          videoSwitchingRef.current ||
          state === PLAYER_STATES.BUFFERING ||
          !reachedExpectedState ||
          !reachedExpectedTime
        ) {
          pendingRemoteRef.current = {
            expectedPlaying: isPlaying,
            expectedTime: targetTime,
            needsSeek: Math.abs(currentTime - targetTime) > 0.6,
            expiresAt: now + PENDING_REMOTE_FALLBACK_MS,
          };
        } else {
          pendingRemoteRef.current = null;
          lastStableRef.current = {
            time: targetTime,
            wallMs: now,
            state: isPlaying ? PLAYER_STATES.PLAYING : PLAYER_STATES.PAUSED,
          };
          videoSwitchingRef.current = false;
        }
        return;
      }

      cancelQueuedLocalIntent();
      const currentTime = player.getCurrentTime() || 0;
      const needsSeek = Math.abs(currentTime - targetTime) > 0.6;

      pendingRemoteRef.current = {
        expectedPlaying: isPlaying,
        expectedTime: targetTime,
        needsSeek,
        expiresAt: now + PENDING_REMOTE_FALLBACK_MS,
      };
      roomPlayingRef.current = isPlaying;

      if (
        !isPlaying &&
        (state === PLAYER_STATES.UNSTARTED || state === PLAYER_STATES.CUED)
      ) {
        player.cueVideoById({ videoId, startSeconds: targetTime });
      } else if (isPlaying) {
        if (needsSeek) {
          player.seekTo(targetTime, true);
        }
        if (
          state !== PLAYER_STATES.PLAYING &&
          state !== PLAYER_STATES.BUFFERING
        ) {
          player.playVideo();
        }
        scheduleAutoplayCheck();
      } else {
        if (needsSeek) {
          player.seekTo(targetTime, true);
          player.pauseVideo();
        }
        needsTapRef.current = false;
        if (
          !needsSeek &&
          (state === PLAYER_STATES.PLAYING ||
            state === PLAYER_STATES.BUFFERING)
        ) {
          player.pauseVideo();
        }
      }

      settlePendingRemote(
        player,
        player.getPlayerState(),
        player.getCurrentTime() || 0,
        Date.now(),
      );
      if (!pendingRemoteRef.current) videoSwitchingRef.current = false;
      lastStableRef.current = {
        time: targetTime,
        wallMs: Date.now(),
        state: isPlaying ? PLAYER_STATES.PLAYING : PLAYER_STATES.PAUSED,
      };
    },
    [
      cancelQueuedLocalIntent,
      getTargetTime,
      isPlaying,
      scheduleAutoplayCheck,
      serverTimeOffsetReady,
      settlePendingRemote,
      updatedBy,
      version,
      videoId,
    ],
  );

  useEffect(() => {
    roomPlaybackRef.current = {
      isPlaying,
      timestamp,
      lastUpdated,
      serverTimeOffsetMs,
    };
    roomPlayingRef.current = isPlaying;
  }, [isPlaying, lastUpdated, serverTimeOffsetMs, timestamp, version]);

  useEffect(() => {
    if (lastVideoIdRef.current === videoId) return;

    lastVideoIdRef.current = videoId;
    videoSwitchingRef.current = true;
    pendingRemoteRef.current = null;
    needsTapRef.current = false;
    localSeekWriteRef.current = null;
    lastStableRef.current = {
      time: 0,
      wallMs: Date.now(),
      state: PLAYER_STATES.UNSTARTED,
    };
    cancelQueuedLocalIntent();
    if (pauseIntentTimeoutRef.current) {
      clearTimeout(pauseIntentTimeoutRef.current);
      pauseIntentTimeoutRef.current = null;
    }

    if (autoplayCheckTimeoutRef.current) {
      clearTimeout(autoplayCheckTimeoutRef.current);
      autoplayCheckTimeoutRef.current = null;
    }
  }, [cancelQueuedLocalIntent, videoId]);

  useEffect(() => {
    if (!playerReady) return;
    applyRemoteRoomState();
  }, [applyRemoteRoomState, playerReady, videoId, version]);

  useEffect(() => {
    if (!playerReady) return;

    const interval = setInterval(() => {
      const player = playerRef.current;
      if (!player || !isReadyRef.current) return;

      const now = Date.now();
      const currentTime = player.getCurrentTime() || 0;
      const state = player.getPlayerState();

      if (settlePendingRemote(player, state, currentTime, now)) return;
      if (videoSwitchingRef.current) return;

      const localSeekWrite = localSeekWriteRef.current;
      if (localSeekWrite) {
        const committedElapsedSec = Math.max(
          0,
          (now - localSeekWrite.wallMs) / 1000,
        );
        const stillAtCommittedPosition =
          state === PLAYER_STATES.PLAYING && localSeekWrite.isPlaying
            ? currentTime >= localSeekWrite.time - 1.2 &&
              currentTime <=
                localSeekWrite.time + committedElapsedSec + 1.2
            : state === PLAYER_STATES.PAUSED && !localSeekWrite.isPlaying
              ? Math.abs(currentTime - localSeekWrite.time) <= 1.2
              : state === PLAYER_STATES.BUFFERING &&
                Math.abs(currentTime - localSeekWrite.time) <= 1.2;
        if (stillAtCommittedPosition) {
          if (state === PLAYER_STATES.PLAYING || state === PLAYER_STATES.PAUSED) {
            lastStableRef.current = { time: currentTime, wallMs: now, state };
            localSeekWriteRef.current = null;
          }
          return;
        }
        localSeekWriteRef.current = null;
      }

      const lastStable = lastStableRef.current;
      const elapsedSec = Math.max(0, (now - lastStable.wallMs) / 1000);

      if (state === PLAYER_STATES.BUFFERING) {
        const candidate = localSeekCandidateRef.current;
        if (
          Math.abs(currentTime - lastStable.time) > 1.2 &&
          (!candidate || Math.abs(currentTime - candidate.time) > 0.4)
        ) {
          queueLocalIntent({
            kind: "seek",
            playing: lastStable.state !== PLAYER_STATES.PAUSED,
            time: currentTime,
          });
        }
        return;
      }

      if (state === PLAYER_STATES.PLAYING) {
        const seekFromPlaying =
          lastStable.state === PLAYER_STATES.PLAYING &&
          (currentTime < lastStable.time - 0.6 ||
            currentTime > lastStable.time + elapsedSec + 1.2);
        const seekFromPaused =
          lastStable.state === PLAYER_STATES.PAUSED &&
          Math.abs(currentTime - lastStable.time) > 0.6;
        if (seekFromPlaying || seekFromPaused) {
          queueLocalIntent({
            kind: "seek",
            playing: true,
            time: currentTime,
          });
        }
      } else if (
        state === PLAYER_STATES.PAUSED &&
        Math.abs(currentTime - lastStable.time) > 0.6
      ) {
        queueLocalIntent({
          kind: "seek",
          playing: false,
          time: currentTime,
        });
      }

      lastStableRef.current = { time: currentTime, wallMs: now, state };
    }, 250);

    return () => {
      clearInterval(interval);
    };
  }, [
    playerReady,
    queueLocalIntent,
    settlePendingRemote,
    videoId,
  ]);

  useEffect(
    () => () => {
      cancelQueuedLocalIntent();
      if (pauseIntentTimeoutRef.current) {
        clearTimeout(pauseIntentTimeoutRef.current);
      }
      if (autoplayCheckTimeoutRef.current) {
        clearTimeout(autoplayCheckTimeoutRef.current);
      }
    },
    [cancelQueuedLocalIntent],
  );

  const onReady: YouTubeProps["onReady"] = useCallback(
    (event: YouTubeEvent) => {
      const player = event.target;
      playerRef.current = player;
      isReadyRef.current = true;
      setPlayerReady(true);
      const state = player.getPlayerState();
      if (
        state === PLAYER_STATES.PLAYING ||
        state === PLAYER_STATES.PAUSED
      ) {
        lastStableRef.current = {
          time: player.getCurrentTime() || 0,
          wallMs: Date.now(),
          state,
        };
      }
      applyRemoteRoomState(player);
    },
    [applyRemoteRoomState],
  );

  const onStateChange: YouTubeProps["onStateChange"] = useCallback(
    (event: YouTubeEvent) => {
      const player = event.target;
      const currentState = event.data;
      const currentTime = player.getCurrentTime() || 0;
      const now = Date.now();

      if (videoSwitchingRef.current) {
        if (getLoadedVideoId(player) !== videoId) return;
        applyRemoteRoomState(player);
        if (videoSwitchingRef.current || pendingRemoteRef.current) return;
      }

      if (
        currentState === PLAYER_STATES.PLAYING ||
        currentState === PLAYER_STATES.BUFFERING
      ) {
        if (pauseIntentTimeoutRef.current) {
          clearTimeout(pauseIntentTimeoutRef.current);
          pauseIntentTimeoutRef.current = null;
        }
      }

      if (currentState === PLAYER_STATES.PLAYING) {
        needsTapRef.current = false;
        setTapPromptVideoId(null);
        if (autoplayCheckTimeoutRef.current) {
          clearTimeout(autoplayCheckTimeoutRef.current);
          autoplayCheckTimeoutRef.current = null;
        }
      }

      if (
        settlePendingRemote(player, currentState, currentTime, now)
      ) {
        return;
      }

      if (
        currentState !== PLAYER_STATES.PLAYING &&
        currentState !== PLAYER_STATES.PAUSED
      ) {
        return;
      }

      if (
        currentState === PLAYER_STATES.PAUSED &&
        needsTapRef.current &&
        roomPlayingRef.current
      ) {
        return;
      }

      const playing = currentState === PLAYER_STATES.PLAYING;
      if (currentState === PLAYER_STATES.PAUSED) {
        if (
          playing !== roomPlayingRef.current &&
          !pauseIntentTimeoutRef.current
        ) {
          pauseIntentTimeoutRef.current = setTimeout(() => {
            pauseIntentTimeoutRef.current = null;
            const currentPlayer = playerRef.current;
            if (
              !currentPlayer ||
              pendingRemoteRef.current ||
              videoSwitchingRef.current ||
              currentPlayer.getPlayerState() !== PLAYER_STATES.PAUSED ||
              !roomPlayingRef.current
            ) {
              return;
            }
            queueLocalIntent({
              kind: "toggle",
              playing: false,
              time: currentPlayer.getCurrentTime() || 0,
            });
          }, 180);
        }
      } else if (playing !== roomPlayingRef.current) {
        queueLocalIntent({
          kind: "toggle",
          playing,
          time: currentTime,
        });
      }
    },
    [
      applyRemoteRoomState,
      queueLocalIntent,
      settlePendingRemote,
      videoId,
    ],
  );

  const handleTap = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    const targetTime = getTargetTime(player);
    const currentTime = player.getCurrentTime() || 0;
    const needsSeek = Math.abs(currentTime - targetTime) > 0.6;
    pendingRemoteRef.current = {
      expectedPlaying: true,
      expectedTime: targetTime,
      needsSeek,
      expiresAt: Date.now() + PENDING_REMOTE_FALLBACK_MS,
    };
    needsTapRef.current = false;
    setTapPromptVideoId(null);

    if (needsSeek) {
      player.seekTo(targetTime, true);
    }
    player.playVideo();
    lastStableRef.current = {
      time: targetTime,
      wallMs: Date.now(),
      state: PLAYER_STATES.PLAYING,
    };
    scheduleAutoplayCheck();
  }, [getTargetTime, scheduleAutoplayCheck]);

  if (!videoId) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="relative aspect-video w-full max-w-full rounded-xl bg-[#080C14]" />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative aspect-video w-full max-w-full overflow-hidden rounded-xl bg-[#080C14]">
        <YouTube
          videoId={videoId}
          opts={opts}
          onReady={onReady}
          onStateChange={onStateChange}
          className="absolute inset-0 h-full w-full"
          iframeClassName="h-full w-full border-0"
        />

        {tapPromptVideoId === videoId && isPlaying && (
          <button
            type="button"
            onClick={handleTap}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 text-base font-medium text-white"
          >
            Tap to sync playback
          </button>
        )}
      </div>
    </div>
  );
}
