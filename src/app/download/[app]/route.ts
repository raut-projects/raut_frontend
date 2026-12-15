import { downloadResponse, parseApp } from "@/lib/app-links";

export const dynamic = "force-dynamic";

export async function GET(request: Request, ctx: { params: Promise<{ app: string }> }) {
  const { app } = await ctx.params;
  return downloadResponse(parseApp(app), request);
}
