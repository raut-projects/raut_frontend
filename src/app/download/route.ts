import { appFromSearchParams, downloadResponse } from "@/lib/app-links";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const app = appFromSearchParams(new URL(request.url).searchParams);
  return downloadResponse(app, request);
}
