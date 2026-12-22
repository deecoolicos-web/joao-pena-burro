// Total global de zurros, guardado no Upstash Redis.
// shortcut: sem limite de pedidos por visitante, acrescentar se alguém inflacionar o contador
async function redis(...comando) {
  const r = await fetch(process.env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(comando),
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error(`Redis respondeu ${r.status}`);
  return Number((await r.json()).result);
}

const responder = async (cache, ...comando) =>
  Response.json({ n: await redis(...comando) }, { headers: { 'Cache-Control': cache } });

// o CDN guarda a leitura 10 s, para não ir ao Redis em cada visita
export const GET = () => responder('max-age=0, s-maxage=10', 'GET', 'zurros');
export const POST = () => responder('no-store', 'INCR', 'zurros');
