/* =====================================================================
   VERHUIZING.EXE · server  (Cloudflare Pages Function)
   Route: /verhuizing/api

   Eenmalig instellen in Cloudflare → Workers & Pages → je Pages-project:
     • Settings → Bindings → Add → D1 database      naam: DB
     • Settings → Variables and Secrets → Add:
         WACHTWOORD = je eigen wachtwoord            (Encrypt)
         HUISNR_LG  = huisnummer Langegracht         (Encrypt)
         HUISNR_SU  = huisnummer Sumatrastraat       (Encrypt)
         BEHEER     = optioneel, tweede wachtwoord   (mag iedereen afmelden)
   Daarna opnieuw deployen (git push).

   Deze repo is openbaar: wachtwoorden en huisnummers staan daarom
   alleen in Cloudflare, nooit in dit bestand. Ontbreekt een huisnummer,
   dan toont de site alleen de straatnaam.
   ===================================================================== */

// ── PLAN · het enige bedieningspaneel ────────────────────────────────
// Eén regel per taak. Het id NOOIT wijzigen of hergebruiken:
// inschrijvingen hangen aan het id. Datum/tijd/tekst mag je vrij aanpassen.
const PLAN = {
  titel: "Verhuizing",
  kalender: "Verhuizing Bram",          // titel in Google/Apple-agenda
  contact: "",                           // optioneel, bv. je telefoonnummer (leeg = verborgen)
  verhuisdag: "2026-10-31",
  vast: ["Bram"],                        // staat bij elke taak, telt niet mee voor het maximum
  // melding in de kop: de eerste regel waarvan de voorwaarde nog niet gehaald is
  //   aantal = minimaal aantal inschrijvingen · elke: true = op elke dag, false = op één van de dagen
  hulpNodig: [
    { tekst: "Hulp nodig op 30, 31 en 01",    taken: ["v30", "v31", "v01"], aantal: 8, elke: false },
    { tekst: "Hulp nodig op 23 en 24 okt",      taken: ["k23", "k24"], aantal: 1, elke: true },
    { tekst: "Hulp nodig op 25, 26, 27 okt",  taken: ["k25", "k26", "k27"], aantal: 1, elke: true },
    { tekst: "Hulp nodig op 7 nov",           taken: ["k07"],               aantal: 1, elke: true },
    { tekst: "Hulp nodig op 3 t/m 7 nov",     taken: ["k07"],               aantal: 2, elke: true },
    { tekst: "Gezellig!" },
  ],
  // eerste vraag na het inloggen: direct inschrijven
  vraag: {
    tekst: "Help je verhuizen op za 31 okt of zo 1 nov?",
    taken: ["v31", "v01"],
    daarna: { tekst: "Ook belangrijk", taken: ["v30"] },
  },
  plaatsen: {
    LG: { straat: "Langegracht",   huisnr: "HUISNR_LG" },   // huisnummer: variabele in Cloudflare
    SU: { straat: "Sumatrastraat", huisnr: "HUISNR_SU" },
    BEIDE: { naam: "Beide huizen", delen: ["LG", "SU"] },
  },
  stad: "Leiden",
  dagdelen: {
    klus:    { van: "10:00", tot: "21:00" },   // gewone dag
    verhuis: { van: "09:00", tot: "21:00" },   // 31 okt en 1 nov
  },
  dagen: {                               // rust = geen klussen · mijlpaal = vast moment
    "2026-10-20": { mijlpaal: "Sleutels {SU}" },     // {SU} / {LG} = naam van die plaats
    "2026-10-22": { rust: true },
    "2026-10-31": { mijlpaal: "Verhuisdag" },
    "2026-11-09": { mijlpaal: "Opleveren {LG}" },
    "2026-11-10": { mijlpaal: "Klaar!" },
  },
  // max = maximaal aantal helpers · 0 = onbeperkt (∞)
  taken: [
  // id     datum         dagdeel    plaats   actie                                  max  extra info
    ["k20", "2026-10-20", "klus",    "SU",  "Schoonmaken en verven",                 3],
    ["k21", "2026-10-21", "klus",    "SU",  "Verven en behangen",                    3],
    // 22 okt rustdag: ["k22", "2026-10-22", "klus",    "SU",  "Verven en behangen",                    3],
    ["k23", "2026-10-23", "klus",    "SU",  "Verven en behangen",                    3],
    ["k24", "2026-10-24", "klus",    "SU",  "Verven en behangen",                    3],
    ["k25", "2026-10-25", "klus",    "SU",  "Verven, behangen en vloeren leggen",    3],
    ["k26", "2026-10-26", "klus",    "SU",  "Verven, behangen en vloeren leggen",    3],
    ["k27", "2026-10-27", "klus",    "SU",  "Verven, behangen en vloeren leggen",    3],
    ["k28", "2026-10-28", "klus",    "SU",  "Vloeren afmaken",                       3],
    ["k29", "2026-10-29", "klus",    "SU",  "Vloeren afmaken",                       3],
    ["v30", "2026-10-30", "klus",    "BEIDE",  "Slaapkamer en poes Luna verhuizen",     5, "busje en auto nodig"],
    ["v31", "2026-10-31", "verhuis", "BEIDE",  "Grote verhuizing",                      0, "busjes en auto's nodig"],
    ["v01", "2026-11-01", "verhuis", "BEIDE",  "Rest grote verhuizing",                 0, "busjes en auto's nodig"],
    ["k02", "2026-11-02", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k03", "2026-11-03", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k04", "2026-11-04", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k05", "2026-11-05", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k06", "2026-11-06", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k07", "2026-11-07", "klus",    "SU",  "Dingen afmaken",                        3],
    ["k08", "2026-11-08", "klus",    "LG",  "Grofvuil buiten en schoonmaken",        3],
  ],
};
// ── einde PLAN ───────────────────────────────────────────────────────

const MAX_INSCHRIJVINGEN = 1000;
let tabelKlaar = false;

const KOP = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
};
const antwoord = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: KOP });

const norm = (s) => String(s ?? "").trim().toUpperCase();
const schoon = (s, max) =>
  String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

// vergelijking in constante tijd
function gelijk(a, b) {
  if (a.length !== b.length) return false;
  let v = 0;
  for (let i = 0; i < a.length; i++) v |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return v === 0;
}

function rol(request, env) {
  const ww = norm(request.headers.get("x-wachtwoord"));
  if (!ww) return null;
  if (env.BEHEER && gelijk(ww, norm(env.BEHEER))) return "beheer";
  if (gelijk(ww, norm(env.WACHTWOORD))) return "helper";
  return null;
}

async function zorgVoorTabel(db) {
  if (tabelKlaar) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS hulp (
       id      TEXT PRIMARY KEY,
       taak    TEXT NOT NULL,
       naam    TEXT NOT NULL,
       notitie TEXT NOT NULL DEFAULT '',
       token   TEXT NOT NULL,
       t       INTEGER NOT NULL
     )`
  ).run();
  tabelKlaar = true;
}

function planVoorPagina(env) {
  const plaatsen = {};
  for (const [k, p] of Object.entries(PLAN.plaatsen)) {
    if (p.delen) { plaatsen[k] = { naam: p.naam, delen: p.delen }; continue; }
    const nr = String(env[p.huisnr] ?? "").trim();
    const naam = nr ? `${p.straat} ${nr}` : p.straat;
    plaatsen[k] = { naam, adres: `${naam}, ${PLAN.stad}` };
  }
  const vul = (tekst) => String(tekst).replace(/\{(\w+)\}/g, (m, k) => (plaatsen[k] ? plaatsen[k].naam : m));
  const dagen = {};
  for (const [datum, info] of Object.entries(PLAN.dagen))
    dagen[datum] = info.mijlpaal ? { ...info, mijlpaal: vul(info.mijlpaal) } : info;
  return {
    ...PLAN, plaatsen, dagen,
    taken: PLAN.taken.map(([id, datum, dagdeel, plaats, actie, max, info]) => ({
      id, datum, dagdeel, plaats, actie, max: max || 0, info: info || "",
    })),
  };
}

export async function onRequest({ request, env }) {
  if (!env.WACHTWOORD)
    return antwoord({ fout: "server", melding: "WACHTWOORD is niet ingesteld in Cloudflare." }, 500);
  if (!env.DB)
    return antwoord({ fout: "server", melding: "D1-koppeling 'DB' ontbreekt in Cloudflare." }, 500);

  const wie = rol(request, env);
  if (!wie) return antwoord({ fout: "wachtwoord" }, 401);
  await zorgVoorTabel(env.DB);

  const methode = request.method;

  if (methode === "GET") {
    const { results } = await env.DB
      .prepare("SELECT id, taak, naam, notitie, t FROM hulp ORDER BY t")
      .all();
    return antwoord({ plan: planVoorPagina(env), hulp: results, beheer: wie === "beheer" });
  }

  let body;
  try { body = await request.json(); } catch { return antwoord({ fout: "json" }, 400); }

  if (methode === "POST") {
    const taak = PLAN.taken.find((r) => r[0] === body.taak);
    if (!taak) return antwoord({ fout: "taak" }, 400);
    const naam = schoon(body.naam, 40);
    const notitie = schoon(body.notitie, 140);
    if (!naam) return antwoord({ fout: "naam" }, 400);

    const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM hulp").first();
    if (n >= MAX_INSCHRIJVINGEN) return antwoord({ fout: "limiet" }, 429);

    const dubbel = await env.DB
      .prepare("SELECT id FROM hulp WHERE taak = ? AND lower(naam) = lower(?)")
      .bind(taak[0], naam)
      .first();
    if (dubbel) return antwoord({ fout: "dubbel" }, 409);

    const id = crypto.randomUUID();
    const token = crypto.randomUUID();
    const max = taak[5] || 0;
    // één SQL-opdracht: tellen en invoegen tegelijk, zodat twee mensen niet samen de laatste plek pakken
    const r = max
      ? await env.DB
          .prepare("INSERT INTO hulp (id, taak, naam, notitie, token, t) SELECT ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM hulp WHERE taak = ?) < ?")
          .bind(id, taak[0], naam, notitie, token, Date.now(), taak[0], max)
          .run()
      : await env.DB
          .prepare("INSERT INTO hulp (id, taak, naam, notitie, token, t) VALUES (?, ?, ?, ?, ?, ?)")
          .bind(id, taak[0], naam, notitie, token, Date.now())
          .run();
    if (!r.meta.changes) return antwoord({ fout: "vol" }, 409);
    return antwoord({ id, token }, 201);
  }

  if (methode === "DELETE") {
    const id = schoon(body.id, 64);
    const r = wie === "beheer"
      ? await env.DB.prepare("DELETE FROM hulp WHERE id = ?").bind(id).run()
      : await env.DB.prepare("DELETE FROM hulp WHERE id = ? AND token = ?").bind(id, String(body.token ?? "")).run();
    return r.meta.changes ? antwoord({ ok: true }) : antwoord({ fout: "niet-gevonden" }, 404);
  }

  return antwoord({ fout: "methode" }, 405);
}
