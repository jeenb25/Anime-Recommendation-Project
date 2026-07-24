import { useState } from "react";
import type { Anime, Recommendation } from "../types";

type Props = {
  anime: Anime | Recommendation;
  onRate: (anime: Anime, score: number) => Promise<void>;
  onWatchlist: (anime: Anime) => Promise<void>;
};

function isRecommendation(
  anime: Anime | Recommendation,
): anime is Recommendation {
  return "reason" in anime;
}

export function AnimeCard({ anime, onRate, onWatchlist }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<void>, successMessage: string) {
    setBusy(true);
    setMessage("");

    try {
      await action();
      setMessage(successMessage);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/20 backdrop-blur">
      <div className="aspect-[3/4] overflow-hidden bg-gradient-to-br from-violet-500/30 via-fuchsia-500/20 to-cyan-400/20">
        {anime.coverImage ? (
          <img
            src={anime.coverImage}
            alt={`${anime.title} cover`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-end p-6 text-2xl font-black text-white/80">
            {anime.title}
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        <div>
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-white">{anime.title}</h3>
            <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-cyan-200">
              {anime.averageScore ?? "--"}%
            </span>
          </div>
          <p className="text-sm text-slate-400">
            {[anime.format, anime.seasonYear, anime.episodes ? `${anime.episodes} eps` : null]
              .filter(Boolean)
              .join(" · ") || "Anime"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {anime.genres.slice(0, 3).map((genre) => (
            <span
              key={genre}
              className="rounded-full border border-violet-300/20 bg-violet-400/10 px-2.5 py-1 text-xs text-violet-200"
            >
              {genre}
            </span>
          ))}
        </div>

        {isRecommendation(anime) && (
          <div className="rounded-2xl bg-cyan-300/10 p-3 text-sm leading-6 text-cyan-100">
            <span className="font-bold">{anime.recommendationScore}% fit.</span>{" "}
            {anime.reason}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[7, 8, 9, 10].map((score) => (
            <button
              key={score}
              type="button"
              disabled={busy}
              onClick={() =>
                void run(() => onRate(anime, score), `Rated ${score}/10`)
              }
              className="rounded-xl border border-white/10 px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-fuchsia-300/50 hover:bg-fuchsia-300/10 disabled:opacity-50"
            >
              {score}/10
            </button>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(() => onWatchlist(anime), "Added to watchlist")
            }
            className="rounded-xl bg-white px-3 py-2 text-xs font-black text-slate-950 transition hover:bg-cyan-200 disabled:opacity-50"
          >
            + Watchlist
          </button>
        </div>

        {message && <p className="text-xs text-slate-300">{message}</p>}
      </div>
    </article>
  );
}
