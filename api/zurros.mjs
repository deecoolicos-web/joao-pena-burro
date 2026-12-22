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

const responder = async (...comando) =>
  Response.json({ n: await redis(...comando) }, { headers: { 'Cache-Control': 'no-store' } });

export const GET = () => responder('GET', 'zurros');
export const POST = () => responder('INCR', 'zurros');
