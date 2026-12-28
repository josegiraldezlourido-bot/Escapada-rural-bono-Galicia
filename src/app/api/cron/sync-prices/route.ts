/**
 * Alternativa al cron de GitHub: Vercel Cron llama aquí y esto lanza el mismo workflow.
 * No sincroniza en Vercel porque allí una función no puede guardar cambios en livePrices.json.
 */
export async function GET(request: Request) {
  const { CRON_SECRET, GITHUB_DISPATCH_TOKEN, VERCEL_GIT_REPO_OWNER, VERCEL_GIT_REPO_SLUG, VERCEL_GIT_COMMIT_REF } = process.env;
  if (!CRON_SECRET || request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!GITHUB_DISPATCH_TOKEN || !VERCEL_GIT_REPO_OWNER || !VERCEL_GIT_REPO_SLUG) {
    return Response.json({ error: "Falta GITHUB_DISPATCH_TOKEN o las variables de sistema de Vercel" }, { status: 500 });
  }
  const r = await fetch(
    `https://api.github.com/repos/${VERCEL_GIT_REPO_OWNER}/${VERCEL_GIT_REPO_SLUG}/actions/workflows/sync-hotel-prices.yml/dispatches`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${GITHUB_DISPATCH_TOKEN}`, Accept: "application/vnd.github+json" },
      body: JSON.stringify({ ref: VERCEL_GIT_COMMIT_REF ?? "main" }),
    },
  );
  return Response.json({ lanzado: r.ok, github: r.status }, { status: r.ok ? 200 : 502 });
}
