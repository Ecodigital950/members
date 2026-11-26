// Função única da área de membros.
// Ações: produto (público), login (aluno), conteudo (aluno logado), admin_setup (primeiro acesso do administrador)
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

const enc = new TextEncoder();
const b64u = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hmacKey = () => crypto.subtle.importKey("raw", enc.encode("membros:" + SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
async function sign(payload: Record<string, unknown>) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(), enc.encode(body));
  return body + "." + b64u(sig);
}
async function verify(token: string) {
  try {
    const [body, sig] = String(token).split(".");
    if (!body || !sig) return null;
    if (!(await crypto.subtle.verify("HMAC", await hmacKey(), unb64u(sig), enc.encode(body)))) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    return p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}
const sha256hex = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

const normEmail = (s: unknown) => String(s ?? "").trim().toLowerCase();
const normTel = (s: unknown) => {
  let d = String(s ?? "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return d;
};

// limite de tentativas por IP: 15 falhas em 10 minutos
async function bloqueado(ip: string) {
  const desde = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db.from("tentativas").select("id", { count: "exact", head: true }).eq("ip", ip).gte("ts", desde);
  return (count ?? 0) >= 15;
}
async function falhou(ip: string) {
  await db.from("tentativas").insert({ ip });
  if (Math.random() < 0.05) await db.from("tentativas").delete().lt("ts", new Date(Date.now() - 86400000).toISOString());
}

async function getProduto(slug: string) {
  const { data } = await db.from("produtos").select("id, slug, nome, config").eq("slug", slug).maybeSingle();
  return data;
}

function configPublica(p: { config: any }) {
  const c = p.config || {};
  const h = c.home || {};
  return {
    produto: c.produto, tema: c.tema,
    home: { eyebrow: h.eyebrow, headline: h.headline, subheadline: h.subheadline, imagemHero: h.imagemHero },
    acesso: { login: c.acesso?.login || "ambos" },
  };
}

async function resolveRef(it: any) {
  if (it.tipo === "pdf" && typeof it.ref === "string" && it.ref.startsWith("sb:")) {
    const { data } = await db.storage.from("pdfs").createSignedUrl(it.ref.slice(3), 4 * 3600);
    return { ...it, ref: data?.signedUrl || "" };
  }
  return it;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, erro: "Método não permitido" }, 405);
  let b: any = {};
  try { b = await req.json(); } catch { return json({ ok: false, erro: "Pedido inválido" }, 400); }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  const slug = String(b.slug || "");

  try {
    if (b.acao === "produto") {
      const p = await getProduto(slug);
      if (!p) return json({ ok: false, erro: "Produto não encontrado" }, 404);
      return json({ ok: true, config: configPublica(p) });
    }

    if (b.acao === "login") {
      if (await bloqueado(ip)) return json({ ok: false, erro: "Muitas tentativas. Aguarde alguns minutos e tente de novo." }, 429);
      const p = await getProduto(slug);
      if (!p) return json({ ok: false, erro: "Produto não encontrado" }, 404);
      const modo = p.config?.acesso?.login || "ambos";
      const raw = String(b.id || "").trim();
      const ehEmail = raw.includes("@");
      if (ehEmail && modo === "telefone") return json({ ok: false, erro: "Neste acesso, entre com o número de telefone da compra." }, 400);
      if (!ehEmail && modo === "email") return json({ ok: false, erro: "Neste acesso, entre com o e-mail da compra." }, 400);
      let q = db.from("acessos").select("id, nome, status").eq("produto_id", p.id);
      if (ehEmail) q = q.eq("email", normEmail(raw));
      else {
        const t = normTel(raw);
        if (t.length < 10) { await falhou(ip); return json({ ok: false, erro: "Digite o telefone com DDD." }, 400); }
        q = q.eq("telefone", t);
      }
      const { data: a } = await q.maybeSingle();
      if (!a) { await falhou(ip); return json({ ok: false, erro: "Não encontramos esse acesso. Confira os dados usados na compra." }, 401); }
      if (a.status !== "ativo") return json({ ok: false, erro: "Seu acesso está bloqueado. Fale com o suporte." }, 403);
      await db.from("acessos").update({ ultimo_acesso: new Date().toISOString() }).eq("id", a.id);
      const token = await sign({ a: a.id, p: p.id, exp: Math.floor(Date.now() / 1000) + 60 * 86400 });
      return json({ ok: true, token, nome: a.nome || "" });
    }

    if (b.acao === "conteudo") {
      const t = await verify(b.token);
      if (!t) return json({ ok: false, erro: "Sessão expirada" }, 401);
      const p = await getProduto(slug);
      if (!p || p.id !== t.p) return json({ ok: false, erro: "Sessão inválida" }, 401);
      const { data: a } = await db.from("acessos").select("id, nome, status").eq("id", t.a).maybeSingle();
      if (!a || a.status !== "ativo") return json({ ok: false, erro: "Acesso bloqueado" }, 403);
      const { data: cp } = await db.from("compras").select("entregavel_id").eq("acesso_id", a.id);
      const comprados = new Set((cp || []).map((x: any) => x.entregavel_id));
      const c = structuredClone(p.config);
      for (const e of c.entregaveis || []) {
        const comprado = comprados.has(e.id);
        if (comprado) { e.status = "liberado"; e.preco = ""; }
        const aberto = e.status !== "bloqueado";
        e.itens = await Promise.all((e.itens || []).map(async (it: any) => aberto ? await resolveRef(it) : { ...it, ref: "" }));
      }
      c.extras = await Promise.all((c.extras || []).map((x: any) => resolveRef(x)));
      return json({ ok: true, config: c, nome: a.nome || "" });
    }

    if (b.acao === "admin_setup") {
      if (await bloqueado(ip)) return json({ ok: false, erro: "Muitas tentativas. Aguarde alguns minutos." }, 429);
      const email = normEmail(b.email), senha = String(b.senha || ""), codigo = String(b.codigo || "").trim().toUpperCase();
      if (senha.length < 8) return json({ ok: false, erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
      const { data: adm } = await db.from("admins").select("email").eq("email", email).maybeSingle();
      const { data: sc } = await db.from("setup_codes").select("hash, usado_em").eq("email", email).maybeSingle();
      if (!adm || !sc || sc.usado_em || sc.hash !== (await sha256hex(codigo))) {
        await falhou(ip);
        return json({ ok: false, erro: "Código inválido ou já usado. Peça um novo código." }, 401);
      }
      const { error: e1 } = await db.auth.admin.createUser({ email, password: senha, email_confirm: true });
      if (e1) {
        const { data: lista } = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
        const u = lista?.users?.find((x: any) => (x.email || "").toLowerCase() === email);
        if (!u) return json({ ok: false, erro: "Não foi possível criar o acesso." }, 500);
        const { error: e2 } = await db.auth.admin.updateUserById(u.id, { password: senha, email_confirm: true });
        if (e2) return json({ ok: false, erro: "Não foi possível definir a senha." }, 500);
      }
      await db.from("setup_codes").update({ usado_em: new Date().toISOString() }).eq("email", email);
      return json({ ok: true });
    }

    return json({ ok: false, erro: "Ação desconhecida" }, 400);
  } catch (e) {
    console.error(e);
    return json({ ok: false, erro: "Erro no servidor" }, 500);
  }
});
