import type { TasteGenre } from "../types";

type Props = {
  profile: TasteGenre[];
  ratingsCount: number;
};

export function TasteProfile({ profile, ratingsCount }: Props) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-fuchsia-300">
            Taste report
          </p>
          <h2 className="mt-2 text-2xl font-black text-white">
            Your genre signal
          </h2>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-300">
          {ratingsCount} ratings
        </span>
      </div>

      <div className="space-y-4">
        {profile.slice(0, 6).map((item) => (
          <div key={item.genre}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-semibold text-slate-200">{item.genre}</span>
              <span className="text-slate-400">{item.percentage}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300"
                style={{ width: `${Math.max(item.percentage, 4)}%` }}
              />
            </div>
          </div>
        ))}

        {profile.length === 0 && (
          <p className="text-sm leading-6 text-slate-400">
            Add a few ratings and this panel will become your personal anime
            taste map.
          </p>
        )}
      </div>
    </section>
  );
}
