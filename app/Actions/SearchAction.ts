"use server";

import {
  GetListByKeyword,
  NextPage,
  type SearchResult,
} from "youtube-search-api";
import type {
  YouTubePageToken,
  YouTubeSearchResponse,
  YouTubeVideoItem,
} from "@/app/Actions/types/yotube";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isYouTubeVideoItem(value: unknown): value is YouTubeVideoItem {
  if (!isRecord(value)) return false;

  const thumbnail = value.thumbnail;
  const byline = value.shortBylineText;
  return (
    value.type === "video" &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    isRecord(thumbnail) &&
    Array.isArray(thumbnail.thumbnails) &&
    thumbnail.thumbnails.length > 0 &&
    thumbnail.thumbnails.every(
      (item: unknown) => isRecord(item) && typeof item.url === "string",
    ) &&
    isRecord(byline) &&
    Array.isArray(byline.runs) &&
    byline.runs.length > 0 &&
    byline.runs.every(
      (run: unknown) => isRecord(run) && typeof run.text === "string",
    )
  );
}

function isPageToken(value: unknown): value is YouTubePageToken {
  return (
    isRecord(value) &&
    (typeof value.nextPageToken === "string" ||
      value.nextPageToken === null) &&
    isRecord(value.nextPageContext)
  );
}

function normalizeResponse(response: SearchResult): YouTubeSearchResponse {
  const items: unknown[] = response.items;
  return {
    items: items.filter(isYouTubeVideoItem),
    nextPage: isPageToken(response.nextPage) ? response.nextPage : null,
  };
}

export default async function searchYouTube(
  query: string,
): Promise<YouTubeSearchResponse> {
  try {
    if (!query) return { items: [], nextPage: null };

    const response = await GetListByKeyword(query, false, 40);
    return normalizeResponse(response);
  } catch (error) {
    console.error("YouTube search error: ", error);
    return { items: [], nextPage: null };
  }
}

export async function NextpagesearchYouTube(
  response: YouTubeSearchResponse | null,
): Promise<YouTubeSearchResponse> {
  const token = response?.nextPage;
  if (!token) return { items: [], nextPage: null };

  try {
    const nextResponse = await NextPage(token, false, 40);
    return normalizeResponse(nextResponse);
  } catch (error) {
    console.error("YouTube search error: ", error);
    return { items: [], nextPage: null };
  }
}
