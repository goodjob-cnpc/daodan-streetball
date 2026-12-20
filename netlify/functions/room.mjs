import { getStore } from "@netlify/blobs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

const ROOM_TTL_MS = 3 * 60 * 60 * 1000;
const DUEL_WAIT_TIMEOUT_MS = 5500;

function sanitizeName(raw) {
  return String(raw ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\r\n\t]/g, " ")
    .trim()
    .slice(0, 12);
}

function sanitizePid(raw) {
  return String(raw ?? "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40);
}

function sanitizeCode(raw) {
  const s = String(raw ?? "").trim();
  return /^\d{4}$/.test(s) ? s : "";
}

export function hashCoin(seed, matchId, round) {
  const str = `${Number(seed) || 1}:${Number(matchId) || 1}:${Number(round) || 0}`;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function resolveDuelRound(attLane, attTier, defLane, defTier, coinRoll = 0.5) {
  if (attLane !== defLane) {
    if (attTier === "perfect") return { scored: true, type: "open_perfect" };
    if (attTier === "good") return { scored: true, type: "open_good" };
    return { scored: false, type: "self_miss" };
  }
  if (attTier === "miss" && defTier === "miss") return { scored: false, type: "double_miss" };
  if (attTier === "miss") return { scored: false, type: "block" };
  if (attTier === "perfect" && defTier !== "perfect") return { scored: true, type: "tough_shot" };
  if (attTier === "good" && defTier === "miss") return { scored: true, type: "bank_in" };
  if (attTier === "good" && defTier === "perfect") return { scored: false, type: "block" };
  return coinRoll < 0.5 ? { scored: true, type: "rim50_in" } : { scored: false, type: "rim50_out" };
}

export function checkDuelWinner(s0, s1) {
  if ((s0 >= 5 && s0 - s1 >= 2) || (s0 >= 9 && s0 > s1)) return 0;
  if ((s1 >= 5 && s1 - s0 >= 2) || (s1 >= 9 && s1 > s0)) return 1;
  return -1;
}

function defaultSpeedPlayer(slot) {
  return { slot, shots: [], goals: 0, perfects: 0, finished: false, elapsedMs: 0, lastEvent: "", ts: 0 };
}

async function loadMeta(store, code) {
  try {
    return await store.get(`rooms/${code}/meta.json`, { type: "json" });
  } catch {
    return null;
  }
}

export async function buildRoomState(store, meta, viewerPid) {
  const viewer = meta.players.find((p) => p.id === viewerPid);
  const viewerSlot = viewer ? viewer.slot : -1;
  const code = meta.code;
  const matchId = meta.matchId || 1;

  if (meta.status !== "playing") {
    return {
      mode: meta.mode,
      duel: { scores: [0, 0], winnerSlot: -1, currentRound: 0, rounds: [] },
      speed: { players: [defaultSpeedPlayer(0), defaultSpeedPlayer(1)] },
    };
  }

  if (meta.mode === "duel") {
    const prefix = `rooms/${code}/m${matchId}/duel_`;
    const { blobs } = await store.list({ prefix });
    const picksByRound = new Map();
    const entries = await Promise.all(
      blobs.map(async (b) => {
        const m = b.key.match(/duel_r(\d+)_p([01])\.json$/);
        if (!m) return null;
        try {
          const data = await store.get(b.key, { type: "json" });
          return { round: Number(m[1]), slot: Number(m[2]), data };
        } catch {
          return null;
        }
      })
    );
    for (const item of entries) {
      if (!item || !item.data) continue;
      if (!picksByRound.has(item.round)) picksByRound.set(item.round, [null, null]);
      picksByRound.get(item.round)[item.slot] = item.data;
    }

    const scores = [0, 0];
    const rounds = [];
    let winnerSlot = -1;
    let currentRound = 0;
    const maxR = picksByRound.size ? Math.max(...picksByRound.keys()) : -1;

    for (let r = 0; r <= maxR; r++) {
      const pair = picksByRound.get(r) || [null, null];
      const attSlot = r % 2;
      const defSlot = 1 - attSlot;
      let waitRemainMs = DUEL_WAIT_TIMEOUT_MS;

      if (Boolean(pair[0]) !== Boolean(pair[1])) {
        const firstSlot = pair[0] ? 0 : 1;
        const missingSlot = 1 - firstSlot;
        const firstPick = pair[firstSlot];
        const waitElapsed = Date.now() - (firstPick.ts || Date.now());
        waitRemainMs = Math.max(0, DUEL_WAIT_TIMEOUT_MS - waitElapsed);
        if (waitElapsed >= DUEL_WAIT_TIMEOUT_MS) {
          const missingKey = `rooms/${code}/m${matchId}/duel_r${r}_p${missingSlot}.json`;
          let existingMissing = null;
          try {
            existingMissing = await store.get(missingKey, { type: "json" });
          } catch {
            existingMissing = null;
          }
          if (existingMissing) {
            pair[missingSlot] = existingMissing;
          } else {
            const autoPick = { slot: missingSlot, lane: 1, tier: "miss", autoTimeout: true, ts: Date.now() };
            await store.setJSON(missingKey, autoPick);
            pair[missingSlot] = autoPick;
          }
          waitRemainMs = 0;
        }
      }

      const p0 = pair[0];
      const p1 = pair[1];

      if (p0 && p1) {
        const att = pair[attSlot];
        const def = pair[defSlot];
        const coin = hashCoin(meta.seed, matchId, r);
        const outcome = resolveDuelRound(att.lane, att.tier, def.lane, def.tier, coin);
        if (outcome.scored) scores[attSlot] += 1;
        rounds.push({
          round: r,
          attSlot,
          defSlot,
          resolved: true,
          autoTimeoutSlot: p0.autoTimeout ? 0 : (p1.autoTimeout ? 1 : -1),
          picks: [
            { lane: p0.lane, tier: p0.tier },
            { lane: p1.lane, tier: p1.tier },
          ],
          outcome,
          scoresAfter: [...scores],
        });
        winnerSlot = checkDuelWinner(scores[0], scores[1]);
        currentRound = r + 1;
        if (winnerSlot !== -1) break;
      } else {
        const myChoice = viewerSlot >= 0 && pair[viewerSlot]
          ? { lane: pair[viewerSlot].lane, tier: pair[viewerSlot].tier }
          : null;
        const oppSlot = viewerSlot === 0 ? 1 : viewerSlot === 1 ? 0 : -1;
        const oppLocked = oppSlot >= 0 ? Boolean(pair[oppSlot]) : Boolean(p0 || p1);
        rounds.push({
          round: r,
          attSlot,
          defSlot,
          resolved: false,
          waitRemainMs,
          myLocked: Boolean(myChoice),
          myChoice,
          oppLocked,
          oppChoice: null,
          outcome: null,
        });
        currentRound = r;
        break;
      }
    }

    return {
      mode: "duel",
      duel: { scores, winnerSlot, currentRound, rounds },
    };
  }

  const [s0, s1] = await Promise.all(
    [0, 1].map(async (slot) => {
      try {
        const d = await store.get(`rooms/${code}/m${matchId}/speed_p${slot}.json`, { type: "json" });
        return d || defaultSpeedPlayer(slot);
      } catch {
        return defaultSpeedPlayer(slot);
      }
    })
  );
  return {
    mode: "speed",
    speed: { players: [s0, s1] },
  };
}

function genCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }

  const store = getStore({ name: "streetball-rooms", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const code = sanitizeCode(url.searchParams.get("code"));
    const pid = sanitizePid(url.searchParams.get("pid"));
    if (!code) {
      return Response.json({ ok: false, error: "invalid_code" }, { status: 400, headers: CORS });
    }
    const meta = await loadMeta(store, code);
    if (!meta) {
      return Response.json({ ok: false, error: "room_not_found" }, { status: 404, headers: CORS });
    }
    if (Date.now() - (meta.createdAt || 0) > ROOM_TTL_MS) {
      return Response.json({ ok: false, error: "room_expired" }, { status: 410, headers: CORS });
    }
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  if (req.method !== "POST") {
    return Response.json({ ok: false, error: "method_not_allowed" }, { status: 405, headers: CORS });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400, headers: CORS });
  }

  const action = String(body.action || "");
  const pid = sanitizePid(body.pid) || `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (action === "create") {
    const mode = body.mode === "speed" ? "speed" : "duel";
    const name = sanitizeName(body.name) || "绿鞋少年";
    const gender = body.gender === "girl" ? "girl" : "boy";

    let code = "";
    for (let i = 0; i < 8; i++) {
      const cand = genCode();
      const existing = await loadMeta(store, cand);
      if (!existing || Date.now() - (existing.createdAt || 0) > ROOM_TTL_MS) {
        code = cand;
        break;
      }
    }
    if (!code) code = genCode();

    const now = Date.now();
    const meta = {
      code,
      mode,
      status: "waiting",
      seed: Math.floor(100000 + Math.random() * 900000),
      matchId: 0,
      startedAt: 0,
      createdAt: now,
      players: [{ slot: 0, id: pid, name, gender }],
    };
    await store.setJSON(`rooms/${code}/meta.json`, meta);
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, code, slot: 0, pid, serverTime: now, meta, state }, { headers: CORS });
  }

  const code = sanitizeCode(body.code);
  if (!code) {
    return Response.json({ ok: false, error: "invalid_code" }, { status: 400, headers: CORS });
  }
  const meta = await loadMeta(store, code);
  if (!meta) {
    return Response.json({ ok: false, error: "room_not_found" }, { status: 404, headers: CORS });
  }
  if (Date.now() - (meta.createdAt || 0) > ROOM_TTL_MS) {
    return Response.json({ ok: false, error: "room_expired" }, { status: 410, headers: CORS });
  }

  if (action === "join") {
    const name = sanitizeName(body.name) || "绿鞋玩家";
    const gender = body.gender === "girl" ? "girl" : "boy";
    let existing = meta.players.find((p) => p.id === pid);
    if (existing) {
      existing.name = name;
      existing.gender = gender;
      await store.setJSON(`rooms/${code}/meta.json`, meta);
    } else if (meta.players.length < 2) {
      const slot = meta.players.length;
      existing = { slot, id: pid, name, gender };
      meta.players.push(existing);
      await store.setJSON(`rooms/${code}/meta.json`, meta);
    } else {
      return Response.json({ ok: false, error: "room_full" }, { status: 409, headers: CORS });
    }
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, code, slot: existing.slot, pid, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  const player = meta.players.find((p) => p.id === pid);
  if (!player) {
    return Response.json({ ok: false, error: "not_in_room" }, { status: 403, headers: CORS });
  }

  if (action === "set_mode") {
    const mode = body.mode === "speed" ? "speed" : body.mode === "duel" ? "duel" : null;
    if (!mode) {
      return Response.json({ ok: false, error: "invalid_mode" }, { status: 400, headers: CORS });
    }
    if (player.slot !== 0) {
      return Response.json({ ok: false, error: "host_only" }, { status: 403, headers: CORS });
    }
    meta.mode = mode;
    await store.setJSON(`rooms/${code}/meta.json`, meta);
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  if (action === "start" || action === "rematch") {
    if (meta.players.length < 2) {
      return Response.json({ ok: false, error: "need_two_players" }, { status: 400, headers: CORS });
    }
    if (body.mode === "duel" || body.mode === "speed") {
      meta.mode = body.mode;
    }
    meta.matchId = (meta.matchId || 0) + 1;
    meta.status = "playing";
    meta.seed = Math.floor(100000 + Math.random() * 900000);
    meta.startedAt = Date.now();
    await store.setJSON(`rooms/${code}/meta.json`, meta);
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  if (action === "duel_pick") {
    if (meta.mode !== "duel" || meta.status !== "playing") {
      return Response.json({ ok: false, error: "invalid_room_state" }, { status: 400, headers: CORS });
    }
    const matchId = Number(body.matchId);
    const round = Number(body.round);
    const lane = Number(body.lane);
    const tier = body.tier === "perfect" || body.tier === "good" || body.tier === "miss" ? body.tier : null;
    if (matchId !== meta.matchId || !Number.isInteger(round) || round < 0 || round > 200 || ![0, 1, 2].includes(lane) || !tier) {
      return Response.json({ ok: false, error: "invalid_pick" }, { status: 400, headers: CORS });
    }
    const key = `rooms/${code}/m${matchId}/duel_r${round}_p${player.slot}.json`;
    let already = null;
    try {
      already = await store.get(key, { type: "json" });
    } catch {
      already = null;
    }
    if (!already) {
      await store.setJSON(key, { slot: player.slot, lane, tier, ts: Date.now() });
    }
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  if (action === "speed_update") {
    if (meta.mode !== "speed" || meta.status !== "playing") {
      return Response.json({ ok: false, error: "invalid_room_state" }, { status: 400, headers: CORS });
    }
    const matchId = Number(body.matchId);
    if (matchId !== meta.matchId) {
      return Response.json({ ok: false, error: "match_mismatch" }, { status: 400, headers: CORS });
    }
    const rawShots = Array.isArray(body.shots) ? body.shots.slice(0, 10) : [];
    const shots = rawShots.map((s) => (s === "perfect" || s === "good" || s === "miss" ? s : "miss"));
    const goals = shots.filter((s) => s === "perfect" || s === "good").length;
    const perfects = shots.filter((s) => s === "perfect").length;
    const finished = Boolean(body.finished) || shots.length >= 10;
    const elapsedMs = Math.max(0, Math.min(30000, Number(body.elapsedMs) || 0));
    const lastEvent = sanitizeName(body.lastEvent);
    const key = `rooms/${code}/m${matchId}/speed_p${player.slot}.json`;
    await store.setJSON(key, {
      slot: player.slot,
      shots,
      goals,
      perfects,
      finished,
      elapsedMs,
      lastEvent,
      ts: Date.now(),
    });
    const state = await buildRoomState(store, meta, pid);
    return Response.json({ ok: true, serverTime: Date.now(), meta, state }, { headers: CORS });
  }

  return Response.json({ ok: false, error: "unknown_action" }, { status: 400, headers: CORS });
};

export const config = {
  path: "/api/room",
};
