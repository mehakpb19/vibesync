export interface YouTubeThumbnail {
  url: string;
  width?: number;
  height?: number;
}

export interface YouTubeVideoItem {
  id: string;
  type: "video";
  title: string;
  thumbnail: {
    thumbnails: YouTubeThumbnail[];
  };
  shortBylineText: {
    runs: { text: string }[];
  };
}

export interface YouTubePageToken {
  nextPageToken: string | null;
  nextPageContext: Record<string, unknown>;
}

export interface YouTubeSearchResponse {
  items: YouTubeVideoItem[];
  nextPage: YouTubePageToken | null;
}
