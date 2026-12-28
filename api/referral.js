const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...args) {
  const r = await fetch(URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(args.map(String))
  });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    let { action, userId, ref, amount } = { ...(req.query || {}), ...(req.body || {}) };
    if (!action && req.url.includes("register")) action = "register";
    if (!action && req.url.includes("/ad")) action = "ad";
    const me = String(userId || "").trim();
    if (!me) return res.json({ ok: false, error: "no user" });

    if (action === "register") {
      const r = String(ref || "").trim();
            if (r && r !== me) {
        const added = await redis("SET", "ref:" + me, r, "NX");
        if (added) await redis("SADD", "invited:" + r, me);
      }
      const invited = (await redis("SMEMBERS", "invited:" + me)) || [];
      const active = (await redis("SMEMBERS", "friends:" + me)) || [];
      const pending = Number(await redis("GET", "pending:" + me)) || 0;
      const activeIds = active.map(String);
      const friendsList = [...new Set([...invited, ...active].map(String))]
        .map(id => ({ id, active: activeIds.includes(id) }));
      return res.json({ ok: true, friendsCount: active.length, refEarned: pending, friendsList });
    }

    if (action === "ad") {
      const ads = Number(await redis("INCR", "ads:" + me));
      const referrer = await redis("GET", "ref:" + me);
      if (referrer && ads === 3) {
        await redis("SADD", "friends:" + referrer, me);
        await redis("INCRBYFLOAT", "pending:" + referrer, "0.01");
      }
      if (referrer && ads >= 3) {
        const cut = (Number(amount) || 0) * 0.10;
        if (cut > 0) await redis("INCRBYFLOAT", "pending:" + referrer, String(cut));
      }
      return res.json({ ok: true, ads });
    }

    if (action === "claim") {
      const pending = Number(await redis("GETDEL", "pending:" + me)) || 0;
      const friends = Number(await redis("SCARD", "friends:" + me)) || 0;
      const ads = Number(await redis("GET", "ads:" + me)) || 0;
      return res.json({ ok: true, pending, friends, ads });
    }

    return res.json({ ok: false, error: "bad action" });
  } catch (e) {
    return res.json({ ok: false, error: String(e) });
  }
};
