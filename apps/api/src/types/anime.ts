export type AnimeSummary = {
  id: number;
  title: string;
  coverImage: string | null;
  genres: string[];
  averageScore: number | null;
  episodes: number | null;
  seasonYear: number | null;
  format: string | null;
};

export type Recommendation = AnimeSummary & {
  recommendationScore: number;
  reason: string;
};

export type TasteGenre = {
  genre: string;
  percentage: number;
  weight: number;
};
