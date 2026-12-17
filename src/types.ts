export type Genre = "Poetry" | "Short Fiction" | "Play" | "Essay" | "Visual Art";

export const GENRES: Genre[] = ["Poetry", "Short Fiction", "Play", "Essay", "Visual Art"];

export const CURATED_COVERS = [
  { url: "/art/cover-coastal-memory.jpg", label: "Coastal Clifftop" },
  { url: "/art/cover-quiet-presence.jpg", label: "Sunlit Casement" },
  { url: "/art/cover-shifting-light.jpg", label: "Terraced Hills" },
  { url: "/art/cover-amber-stage.jpg", label: "Amber Ghost Light" },
  { url: "/art/cover-rain-letters.jpg", label: "Rain & Letters" },
  { url: "/art/cover-ceramic-dusk.jpg", label: "Stoneware Dusk" },
  { url: "/art/cover-midnight-tram.jpg", label: "Alfama Evening" },
  { url: "/art/cover-botanical-study.jpg", label: "Olive & Fig Study" },
] as const;

export interface User {
  id: string;
  handle: string;
  name: string;
  email: string;
  discipline: string;
  location: string;
  bio: string;
  avatarUrl: string;
  signatureNote: string;
  createdAt: string;
}

export interface Work {
  id: string;
  slug: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorDiscipline: string;
  authorBio?: string;
  authorLocation?: string;
  title: string;
  subtitle: string;
  genre: Genre;
  medium: string;
  excerpt: string;
  content?: string;
  coverUrl: string;
  tags: string[];
  readMinutes: number;
  status: "published" | "draft";
  featured: boolean;
  applauseCount: number;
  viewsCount: number;
  commentsCount: number;
  liked?: boolean;
  bookmarked?: boolean;
  followingAuthor?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorSummary {
  id: string;
  handle: string;
  name: string;
  discipline: string;
  location: string;
  bio: string;
  avatarUrl: string;
  signatureNote: string;
  worksCount: number;
  followersCount?: number;
  totalApplause?: number;
  following?: boolean;
  createdAt?: string;
}

export interface CommentItem {
  id: string;
  workId: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  quoteExcerpt: string;
  body: string;
  createdAt: string;
}

export interface CollectionItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  coverUrl: string;
  curatorId: string;
  curatorName: string;
  curatorHandle: string;
  curatorAvatar?: string;
  worksCount?: number;
  createdAt: string;
}

export interface MuseResponse {
  summary: string;
  strengths: string[];
  suggestions: string[];
  titleIdeas: string[];
  model: string;
}

export interface ShelfData {
  user: User;
  bookmarks: Work[];
  myWorks: Work[];
  following: AuthorSummary[];
}
