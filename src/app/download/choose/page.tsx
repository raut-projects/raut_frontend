import type { Metadata } from "next";
import {
  APP_STORE_LINKS,
  parseApp,
  playStoreUrl,
  utmParams,
  type RautApp,
} from "@/lib/app-links";

export const metadata: Metadata = {
  title: "Download RAUT",
  description: "Get the RAUT rider or driver app on Google Play.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function toParams(raw: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") params.append(key, value);
    else if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
  }
  return params;
}

const COPY: Record<RautApp, { title: string; subtitle: string }> = {
  rider: { title: "I need a ride", subtitle: "Nahitaji usafiri" },
  driver: { title: "I drive with RAUT", subtitle: "Naendesha na RAUT" },
};

export default async function DownloadChooser({ searchParams }: { searchParams: SearchParams }) {
  const params = toParams(await searchParams);
  const ios = params.get("platform") === "ios";
  const selected = parseApp(params.get("app"));
  const utm = utmParams(params).toString();
  const apps: RautApp[] = selected === "driver" ? ["driver", "rider"] : ["rider", "driver"];

  const hrefFor = (app: RautApp) =>
    ios ? playStoreUrl(app, params) : `/download/${app}/${utm ? `?${utm}` : ""}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-sm">
        <img src="/logo.png" alt="RAUT" className="mx-auto mb-6 h-14 w-14 rounded-xl" />
        <h1 className="text-center text-2xl font-semibold text-slate-900">Get the RAUT app</h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          {ios
            ? "RAUT is on Android for now. The iPhone app is coming soon. Programu ya iPhone inakuja hivi karibuni."
            : "Choose your app. Chagua programu yako."}
        </p>

        <div className="mt-8 flex flex-col gap-3">
          {apps.map((app) => (
            <a
              key={app}
              href={hrefFor(app)}
              className={
                app === (selected ?? "rider")
                  ? "flex min-h-14 flex-col justify-center rounded-xl bg-black px-5 py-3 text-white"
                  : "flex min-h-14 flex-col justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900"
              }
            >
              <span className="text-base font-semibold">{COPY[app].title}</span>
              <span className="text-sm opacity-70">
                {COPY[app].subtitle} · {APP_STORE_LINKS[app].name}
              </span>
            </a>
          ))}
        </div>

        {ios && (
          <p className="mt-6 text-center text-sm text-slate-500">
            Have an Android phone? Open this link on it to install.
          </p>
        )}
      </div>
    </main>
  );
}
