export type Anime = {
  id: number;
  title: string;
  coverImage: string | null;
  genres: string[];
  averageScore: number | null;
  episodes: number | null;
  seasonYear: number | null;
  format: string | null;
};

export type Recommendation = Anime & {
  recommendationScore: number;
  reason: string;
};

export type TasteGenre = {
  genre: string;
  percentage: number;
  weight: number;
};

export type RecommendationResponse = {
  user: {
    id: string;
    displayName: string;
  };
  profile: TasteGenre[];
  ratingsCount: number;
  today: Recommendation | null;
  recommendations: Recommendation[];
};
