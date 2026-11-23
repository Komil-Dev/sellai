export function GET() {
  return Response.json({ status: "ok", service: "sell-ai", timestamp: new Date().toISOString() });
}
