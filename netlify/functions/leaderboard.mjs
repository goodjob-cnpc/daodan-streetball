import { getStore } from "@netlify/blobs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

const NPCS = {
  easy: [
    { name: "街球王阿酷", score: 115, gender: "boy", isNpc: true },
    { name: "灌篮大胖", score: 85, gender: "boy", isNpc: true },
    { name: "闪电小美", score: 60, gender: "girl", isNpc: true },
    { name: "捣蛋小浣熊", score: 38, gender: "boy", isNpc: true },
    { name: "公园老爷爷", score: 20, gender: "boy", isNpc: true },
  ],
  challenge: [
    { name: "街球王阿酷", score: 95, gender: "boy", isNpc: true },
    { name: "灌篮大胖", score: 70, gender: "boy", isNpc: true },
    { name: "闪电小美", score: 50, gender: "girl", isNpc: true },
    { name: "捣蛋小浣熊", score: 30, gender: "boy", isNpc: true },
    { name: "公园老爷爷", score: 15, gender: "boy", isNpc: true },
  ],
  rhythm: [
    { name: "街球小旋风", score: 28500, gender: "boy", stars: 3, maxCombo: 12, isNpc: true },
    { name: "琴键小能手", score: 24800, gender: "girl", stars: 3, maxCombo: 9, isNpc: true },
    { name: "节奏小将", score: 21200, gender: "boy", stars: 2, maxCombo: 7, isNpc: true },
    { name: "阿狸小猫", score: 18500, gender: "cat", stars: 2, maxCombo: 6, isNpc: true },
    { name: "快乐投篮手", score: 15000, gender: "girl", stars: 2, maxCombo: 5, isNpc: true },
  ],
};

const VALID_MODES = ["easy", "challenge", "rhythm"];
function normalizeMode(raw) {
  return VALID_MODES.includes(raw) ? raw : null;
}

function sanitizeName(raw) {
  return String(raw ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\r\n\t]/g, " ")
    .trim()
    .slice(0, 12);
}

function mergeTop10(mode, playerRecords) {
  const combined = [...playerRecords, ...NPCS[mode]];
  combined.sort((a, b) => (b.score - a.score) || ((a.ts || 0) - (b.ts || 0)));
  return combined.slice(0, 10);
}

async function loadTopRecords(store, mode) {
  const prefix = `scores/${mode}/`;
  const { blobs } = await store.list({ prefix });
  const topKeys = blobs
    .map((b) => b.key)
    .sort()
    .slice(0, 25);
  const entries = await Promise.all(
    topKeys.map(async (k) => {
      try {
        return await store.get(k, { type: "json" });
      } catch {
        return null;
      }
    })
  );
  return entries.filter((x) => x && typeof x.score === "number" && x.name);
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }

  const url = new URL(req.url);
  const store = getStore("streetball-leaderboard");

  if (req.method === "GET") {
    const mode = normalizeMode(url.searchParams.get("mode")) || "challenge";
    try {
      const records = await loadTopRecords(store, mode);
      const list = mergeTop10(mode, records);
      return Response.json({ ok: true, mode, online: true, list }, { headers: CORS });
    } catch (err) {
      return Response.json(
        { ok: false, mode, online: false, error: "leaderboard_read_failed", list: NPCS[mode] },
        { status: 500, headers: CORS }
      );
    }
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return Response.json({ ok: false, error: "invalid_json" }, { status: 400, headers: CORS });
    }

    const mode = normalizeMode(body.mode);
    if (!mode) {
      return Response.json({ ok: false, error: "invalid_mode" }, { status: 400, headers: CORS });
    }

    const name = sanitizeName(body.name);
    if (!name) {
      return Response.json({ ok: false, error: "empty_name" }, { status: 400, headers: CORS });
    }

    const scoreNum = Number(body.score);
    if (!Number.isInteger(scoreNum) || scoreNum < 0 || scoreNum > 99999) {
      return Response.json({ ok: false, error: "invalid_score" }, { status: 400, headers: CORS });
    }

    const gender = body.gender === "girl" ? "girl" : (body.gender === "cat" ? "cat" : "boy");
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 7);
    const inv = String(99999 - scoreNum).padStart(5, "0");
    const key = `scores/${mode}/${inv}_${ts}_${rand}`;
    const id = `${ts}_${rand}`;
    const record = { id, name, score: scoreNum, gender, ts, isNpc: false };
    if (Number.isInteger(Number(body.stars))) {
      record.stars = Math.max(0, Math.min(3, Number(body.stars)));
    }
    if (Number.isInteger(Number(body.maxCombo))) {
      record.maxCombo = Math.max(0, Math.min(999, Number(body.maxCombo)));
    }

    await store.setJSON(key, record);
    const records = await loadTopRecords(store, mode);
    if (!records.some((r) => r.id === id)) records.push(record);
    const list = mergeTop10(mode, records);
    const idx = list.findIndex((r) => r.id === id);
    const rank = idx >= 0 ? idx + 1 : 0;

    return Response.json({ ok: true, mode, online: true, rank, entry: record, list }, { headers: CORS });
  }

  return Response.json({ ok: false, error: "method_not_allowed" }, { status: 405, headers: CORS });
};

export const config = {
  path: "/api/leaderboard",
};
