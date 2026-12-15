export type RautApp = "driver" | "rider";

export const APP_STORE_LINKS: Record<RautApp, { name: string; android: string }> = {
  driver: {
    name: "RAUT Driver",
    android: "https://play.google.com/store/apps/details?id=com.raut.raut_driver",
  },
  rider: {
    name: "RAUT",
    android: "https://play.google.com/store/apps/details?id=com.raut.raut_rider",
  },
};

export const DOWNLOAD_CHOOSER_PATH = "/download/choose/";

export function parseApp(value: string | null | undefined): RautApp | null {
  const v = (value ?? "").trim().toLowerCase().replace(/[-_]?app$/, "");
  return v === "driver" || v === "rider" ? v : null;
}

export function appFromSearchParams(params: URLSearchParams): RautApp | null {
  const explicit = parseApp(params.get("app"));
  if (explicit) return explicit;
  for (const key of params.keys()) {
    const app = parseApp(key);
    if (app) return app;
  }
  return null;
}

export function utmParams(params: URLSearchParams): URLSearchParams {
  const utm = new URLSearchParams();
  for (const [key, value] of params) {
    if (key.toLowerCase().startsWith("utm_") && value) utm.append(key, value);
  }
  return utm;
}

export function playStoreUrl(app: RautApp, params: URLSearchParams): string {
  const url = new URL(APP_STORE_LINKS[app].android);
  const utm = utmParams(params).toString();
  if (utm) url.searchParams.set("referrer", utm);
  return url.toString();
}

export function isIos(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return /iPhone|iPad|iPod/i.test(userAgent);
}

export function chooserUrl(params: URLSearchParams, extra: Record<string, string> = {}): string {
  const next = utmParams(params);
  for (const [key, value] of Object.entries(extra)) next.set(key, value);
  const qs = next.toString();
  return qs ? `${DOWNLOAD_CHOOSER_PATH}?${qs}` : DOWNLOAD_CHOOSER_PATH;
}

export function downloadResponse(app: RautApp | null, request: Request): Response {
  const params = new URL(request.url).searchParams;
  let location: string;
  if (!app) {
    location = chooserUrl(params);
  } else if (isIos(request.headers.get("user-agent"))) {
    location = chooserUrl(params, { app, platform: "ios" });
  } else {
    location = playStoreUrl(app, params);
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      Vary: "User-Agent",
    },
  });
}
