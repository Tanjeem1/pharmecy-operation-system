// Lightweight health check for Render. It does not call the API, so the
// frontend deploys successfully even if the backend is asleep or misconfigured.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok" });
}
