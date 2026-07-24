import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  getRecommendations,
  saveRating,
  saveToWatchlist,
  searchAnime,
} from "./api";
import { AnimeCard } from "./components/AnimeCard";
import { TasteProfile } from "./components/TasteProfile";
import type { Anime, RecommendationResponse } from "./types";

const DEMO_USER_ID = "demo-user";

export default function App() {
  const [dashboard, setDashboard] = useState<RecommendationResponse | null>(
    null,
  );
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const refreshDashboard = useCallback(async () => {
    setError("");

    try {
      const result = await getRecommendations(DEMO_USER_ID);
      setDashboard(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load recommendations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshDashboard();
  }, [refreshDashboard]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (query.trim().length < 2) {
      return;
    }

    setSearching(true);
    setError("");

    try {
      setSearchResults(await searchAnime(query.trim()));
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Search failed.",
      );
    } finally {
      setSearching(false);
    }
  }

  async function handleRate(anime: Anime, score: number) {
    await saveRating(DEMO_USER_ID, anime, score);
    await refreshDashboard();
  }

  async function handleWatchlist(anime: Anime) {
    await saveToWatchlist(DEMO_USER_ID, anime);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.22),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(34,211,238,0.16),transparent_30%),radial-gradient(circle_at_50%_100%,rgba(217,70,239,0.16),transparent_35%)]" />

      <header className="relative border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#top" className="text-xl font-black tracking-tight">
            Ani<span className="text-cyan-300">Lens</span>
          </a>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300">
            Demo profile
          </span>
        </div>
      </header>

      <main id="top" className="relative mx-auto max-w-7xl px-6 pb-20 pt-14">
        <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-fuchsia-300">
              Explainable anime discovery
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl">
              Find the next story that fits{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-200 bg-clip-text text-transparent">
                your taste.
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Rate what you know. AniLens turns those signals into a genre
              profile, scores trending candidates, and explains every pick.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur"
          >
            <label htmlFor="anime-search" className="sr-only">
              Search anime
            </label>
            <div className="flex gap-3">
              <input
                id="anime-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search an anime..."
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/60"
              />
              <button
                type="submit"
                disabled={searching || query.trim().length < 2}
                className="rounded-2xl bg-cyan-200 px-5 py-3 font-black text-slate-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {searching ? "Searching" : "Search"}
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div className="mt-8 rounded-2xl border border-rose-300/20 bg-rose-400/10 p-4 text-rose-100">
            {error} Make sure PostgreSQL is running, the database is seeded,
            and the API is available on port 4000.
          </div>
        )}

        {searchResults.length > 0 && (
          <section className="mt-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">
                  Search
                </p>
                <h2 className="mt-2 text-3xl font-black">Results</h2>
              </div>
              <button
                type="button"
                onClick={() => setSearchResults([])}
                className="text-sm text-slate-400 hover:text-white"
              >
                Clear
              </button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {searchResults.map((anime) => (
                <AnimeCard
                  key={anime.id}
                  anime={anime}
                  onRate={handleRate}
                  onWatchlist={handleWatchlist}
                />
              ))}
            </div>
          </section>
        )}

        {loading ? (
          <div className="mt-16 text-slate-400">Building your taste map...</div>
        ) : (
          dashboard && (
            <>
              <section className="mt-16 grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
                <TasteProfile
                  profile={dashboard.profile}
                  ratingsCount={dashboard.ratingsCount}
                />

                <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/20 via-fuchsia-500/10 to-cyan-400/10 p-6">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-200">
                    Today&apos;s recommendation
                  </p>
                  {dashboard.today ? (
                    <div className="mt-5 grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                      <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-white/10">
                        {dashboard.today.coverImage && (
                          <img
                            src={dashboard.today.coverImage}
                            alt={`${dashboard.today.title} cover`}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <span className="rounded-full bg-cyan-200 px-3 py-1 text-xs font-black text-slate-950">
                          {dashboard.today.recommendationScore}% match
                        </span>
                        <h2 className="mt-4 text-3xl font-black">
                          {dashboard.today.title}
                        </h2>
                        <p className="mt-4 leading-7 text-slate-200">
                          {dashboard.today.reason}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {dashboard.today.genres.slice(0, 4).map((genre) => (
                            <span
                              key={genre}
                              className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-200"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 text-slate-300">
                      Add ratings to unlock a daily recommendation.
                    </p>
                  )}
                </div>
              </section>

              <section className="mt-16">
                <div className="mb-7">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-fuchsia-300">
                    Ranked for you
                  </p>
                  <h2 className="mt-2 text-3xl font-black">
                    Recommendation queue
                  </h2>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {dashboard.recommendations.map((anime) => (
                    <AnimeCard
                      key={anime.id}
                      anime={anime}
                      onRate={handleRate}
                      onWatchlist={handleWatchlist}
                    />
                  ))}
                </div>
              </section>
            </>
          )
        )}
      </main>
    </div>
  );
}
