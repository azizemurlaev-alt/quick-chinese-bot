// Quick Chinese — Telegram-бот на Cloudflare Workers + D1
// Секреты (НЕ в коде): BOT_TOKEN, WEBHOOK_SECRET. База: binding DB.

import APP_HTML from "./app.js";
import LESSONS from "./lessons.js";
import CONTENT_HSK1 from "./content.js";
import CONTENT_MORE from "./content_more.js";
import LEVEL_WORDS, { LESSON_TITLES } from "./vocab.js";
import LESSON_TEXTS from "./texts.js";

const PACK = 20; // слов в одном наборе
let ORIGIN = ""; // адрес воркера, нужен для кнопки мини-приложения
const INTERVAL_MIN = [10, 1440, 2880, 5760, 10080, 20160]; // по рекорду 0..5: 10 мин, 1, 2, 4, 7, 14 дней
const HSK_LEVELS = [1, 2, 3, 4, 5, 6];

// Уроки новых слов: уровень → (иероглиф → [номер урока]). У HSK 1 уроки лежат в lessons.js.
// HSK 3.0-курс может повторять слово в разных уровнях (повторение), поэтому ключ — пара уровень+слово.
const NEW_LESSONS = {};
for (const [lv, words] of Object.entries(LEVEL_WORDS)) {
  const m = new Map();
  for (const w of words) m.set(w[0], [w[4]]);
  NEW_LESSONS[lv] = m;
}

/* ---------- Контент: фразы, диалоги, пропуски ---------- */

// HSK 1: content.js (без уровня, уровень считаем первым). HSK 2–6: content_more.js.
const CONTENT = (() => {
  const out = { phrases: [], qa: [], gaps: [] };
  for (const kind of Object.keys(out)) {
    (CONTENT_HSK1[kind] || []).forEach((it, i) => out[kind].push({ ...it, lv: 1, id: `1-${kind}-${i}` }));
    (CONTENT_MORE[kind] || []).forEach((it, i) => out[kind].push({ ...it, lv: it.lv || 2, id: `${it.lv || 2}-${kind}-${i}` }));
  }
  return out;
})();
const CONTENT_JSON = JSON.stringify({ ...CONTENT, lesson_titles: LESSON_TITLES, texts: LESSON_TEXTS });

/* ---------- Замена курса HSK 2–6 на HSK 3.0 ----------
   Старые списки HSK 2.0 (source_row 100000+) удаляются вместе с прогрессом
   по ним; HSK 1 (id 1–319) и прогресс HSK 1 не трогаем. Новые слова курса
   HSK 3.0 (@newsilkroad_bot) получают source_row с 200000.
   В курсе HSK 3.0 слово может повторяться на нескольких уровнях, а в D1
   hanzi уникален. Поэтому к служебному hanzi в БД добавляются невидимые
   U+200B (по числу уровня-1), а API и приложение их убирают. */

const VOCAB_VERSION = "hsk30-2026-12";
const EXTRA_COLS = [
  ["pos", "TEXT"], ["example_zh", "TEXT"], ["example_pinyin", "TEXT"], ["example_ru", "TEXT"],
];
const SEED_BY_LEVEL = {};
{
  let row = 200000;
  for (const lv of [2, 3, 4, 5, 6]) {
    SEED_BY_LEVEL[lv] = (LEVEL_WORDS[lv] || []).map((w) => {
      const storedHanzi = w[0] + "\u200b".repeat(lv - 1);
      return [++row, storedHanzi, w[1], w[2], "", lv, w[5] || "", w[6] || "", w[7] || "", w[8] || ""];
    });
  }
}

let seedReady = false;
let seedPromise = null;

function ensureSeed(env) {
  if (seedReady) return Promise.resolve();
  if (!seedPromise) {
    seedPromise = doSeed(env)
      .then(() => { seedReady = true; })
      .finally(() => { seedPromise = null; });
  }
  return seedPromise;
}

async function doSeed(env) {
  const info = (await env.DB.prepare("PRAGMA table_info(words)").all()).results || [];
  const haveCols = new Set(info.map((c) => c.name));
  for (const [name, type] of EXTRA_COLS) {
    if (!haveCols.has(name)) await env.DB.prepare(`ALTER TABLE words ADD COLUMN ${name} ${type}`).run();
  }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)").run();
  const expected = [319, 214, 533, 997, 1595, 1794];
  const ver = await env.DB.prepare("SELECT value FROM app_meta WHERE key='vocab_version'").first();
  if (ver && ver.value === VOCAB_VERSION) {
    const cur = await env.DB.prepare("SELECT hsk_level lv, COUNT(*) n FROM words GROUP BY hsk_level ORDER BY hsk_level").all();
    if (cur.results.length === 6 && cur.results.every((r, i) => Number(r.n) === expected[i])) return;
  }
  console.log("migrating vocabulary to", VOCAB_VERSION);

  // Убираем старый курс HSK 2.0 и его прогресс. HSK 1 не затрагивается.
  for (const tbl of ["user_word_events", "user_favorites", "attempts", "user_words",
    "course_unit_words", "word_examples", "word_components", "collocations", "exercises"]) {
    try {
      await env.DB.prepare(`DELETE FROM ${tbl} WHERE word_id IN (SELECT id FROM words WHERE hsk_level BETWEEN 2 AND 6)`).run();
    } catch (e) { console.error("skip cleanup", tbl, e && e.message); }
  }
  await env.DB.prepare("DELETE FROM words WHERE hsk_level BETWEEN 2 AND 6").run();

  // D1: не больше 100 связанных параметров на запрос. 8 строк × 10 колонок = 80.
  const ROWS_PER_STMT = 8;
  const STMTS_PER_BATCH = 25;
  for (const lv of [2, 3, 4, 5, 6]) {
    const rows = SEED_BY_LEVEL[lv];
    let batch = [];
    for (let i = 0; i < rows.length; i += ROWS_PER_STMT) {
      const chunk = rows.slice(i, i + ROWS_PER_STMT);
      const placeholders = chunk.map(() => "(?,?,?,?,?,?,?,?,?,?)").join(",");
      const args = [];
      for (const r of chunk) args.push(...r);
      batch.push(
        env.DB.prepare(
          `INSERT OR IGNORE INTO words(source_row, hanzi, pinyin, meaning_ru, emoji, hsk_level, pos, example_zh, example_pinyin, example_ru) VALUES ${placeholders}`
        ).bind(...args)
      );
      if (batch.length >= STMTS_PER_BATCH) {
        await env.DB.batch(batch);
        batch = [];
      }
    }
    if (batch.length) await env.DB.batch(batch);
    console.log("seeded HSK 3.0 level", lv, rows.length);
  }
  const after = await env.DB.prepare("SELECT hsk_level lv, COUNT(*) n FROM words GROUP BY hsk_level ORDER BY hsk_level").all();
  if (after.results.length !== 6 || !after.results.every((r, i) => Number(r.n) === expected[i]))
    throw new Error("vocab count mismatch: " + JSON.stringify(after.results));
  await env.DB.prepare("INSERT INTO app_meta(key,value) VALUES('vocab_version',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
    .bind(VOCAB_VERSION).run();
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    ORIGIN = url.origin;

    // Мини-приложение и его API
    if (url.pathname === "/app") {
      return new Response(APP_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    }
    if (url.pathname.startsWith("/api/")) {
      try { return await apiRoute(req, url, env); }
      catch (e) { console.error("api error", e && e.stack || e); return jsonResp({ error: "server" }, 500); }
    }

    // Одноразовая регистрация вебхука: /setup?secret=WEBHOOK_SECRET
    if (url.pathname === "/setup") {
      if (url.searchParams.get("secret") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
      const r = await tg(env, "setWebhook", {
        url: `${url.origin}/webhook`,
        secret_token: env.WEBHOOK_SECRET,
        allowed_updates: ["message", "callback_query"],
      });
      await sleep(1200);
      await tg(env, "setMyCommands", {
        commands: [
          { command: "start", description: "Главное меню" },
          { command: "progress", description: "Мой прогресс" },
        ],
      });
      await sleep(1200);
      await tg(env, "setChatMenuButton", {
        menu_button: { type: "web_app", text: "Учить", web_app: { url: `${url.origin}/app` } },
      });
      return new Response(JSON.stringify(r, null, 2), { headers: { "content-type": "application/json" } });
    }

    if (url.pathname === "/webhook" && req.method === "POST") {
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET)
        return new Response("forbidden", { status: 403 });
      const update = await req.json();
      ctx.waitUntil(handle(update, env).catch((e) => console.error("handle error", e && e.stack || e)));
      return new Response("ok");
    }

    return new Response("Quick Chinese bot is running");
  },
};

/* ---------- Telegram helpers ---------- */

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function tg(env, method, body, retried = false) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!j.ok && j.error_code === 429 && !retried) {
    await sleep(((j.parameters && j.parameters.retry_after) || 1) * 1000 + 300);
    return tg(env, method, body, true);
  }
  if (!j.ok && !String(j.description).includes("not modified")) console.error(method, j);
  return j;
}

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const btn = (text, data) => ({ text, callback_data: data });
const hz = (s) => String(s ?? "").replace(/\*/g, "").replace(/\u200b/g, ""); // звёздочка и служебный U+200B
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

// c = { chat, msg? }: если есть msg — редактируем сообщение, иначе отправляем новое
async function show(env, c, text, rows) {
  const body = { chat_id: c.chat, text, parse_mode: "HTML", reply_markup: { inline_keyboard: rows } };
  if (c.msg) return tg(env, "editMessageText", { ...body, message_id: c.msg });
  return tg(env, "sendMessage", body);
}

/* ---------- Пользователь ---------- */

async function getUser(env, from) {
  await env.DB.prepare(
    `INSERT INTO users(telegram_id, username, first_name) VALUES(?,?,?)
     ON CONFLICT(telegram_id) DO UPDATE SET username=excluded.username, first_name=excluded.first_name`
  ).bind(from.id, from.username ?? null, from.first_name ?? null).run();

  const u = await env.DB.prepare("SELECT * FROM users WHERE telegram_id=?").bind(from.id).first();

  const today = new Date().toISOString().slice(0, 10);
  const last = u.last_active_at ? u.last_active_at.slice(0, 10) : null;
  if (last !== today) {
    const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const streak = last === yesterday ? u.streak + 1 : 1;
    await env.DB.prepare("UPDATE users SET streak=?, last_active_at=? WHERE id=?")
      .bind(streak, new Date().toISOString(), u.id).run();
    u.streak = streak;
  }
  return u;
}

/* ---------- Роутинг ---------- */

async function handle(u, env) {
  await ensureSeed(env);
  if (u.message && u.message.text) {
    const m = u.message;
    const user = await getUser(env, m.from);
    const t = m.text.trim();
    const c = { chat: m.chat.id };
    if (t.startsWith("/progress")) return screenProgress(env, c, user);
    return screenMenu(env, c, user);
  }

  if (u.callback_query) {
    const q = u.callback_query;
    await tg(env, "answerCallbackQuery", { callback_query_id: q.id });
    if (!q.message) return;
    const user = await getUser(env, q.from);
    const c = { chat: q.message.chat.id, msg: q.message.message_id };
    const [a, ...p] = String(q.data).split(":");
    const n = Number(p[0]);

    switch (a) {
      case "m": return screenMenu(env, c, user);
      case "l": return screenLevels(env, c, user);
      case "g": return screenPacks(env, c, user, Number(p[0]));
      case "p": return screenPack(env, c, user, Number(p[0]), Number(p[1]));
      case "c": return screenCard(env, c, Number(p[0]), Number(p[1]), Number(p[2]), false);
      case "r": return screenCard(env, c, Number(p[0]), Number(p[1]), Number(p[2]), true);
      case "k": return answerCard(env, c, user, Number(p[0]), Number(p[1]), Number(p[2]), p[3] === "1");
      case "q": return screenQuiz(env, c, user, Number(p[0]) || 0, Number(p[1]) || 0);
      case "a": return answerQuiz(env, c, user, Number(p[0]), Number(p[1]), Number(p[2]), Number(p[3]), Number(p[4]));
      case "s": return screenProgress(env, c, user);
      default: return screenMenu(env, c, user);
    }
  }
}

/* ---------- Экраны ---------- */

async function screenMenu(env, c, user) {
  const name = esc(user.first_name || "друг");
  const text = `你好, <b>${name}</b>! 👋\n\nЯ помогу выучить китайские слова курса HSK 1–6.\nВыбери, с чего начнём:`;
  return show(env, c, text, [
    [{ text: "🎮 Мини-приложение", web_app: { url: `${ORIGIN}/app` } }],
    [btn("📚 Учить слова", "l")],
    [btn("🔁 Повторение", "q:0:0")],
    [btn("📊 Мой прогресс", "s")],
  ]);
}

async function totalWords(env) {
  return (await env.DB.prepare("SELECT COUNT(*) n FROM words").first()).n;
}

async function levelStats(env, user) {
  const { results } = await env.DB.prepare(
    `SELECT w.hsk_level lv, COUNT(*) total,
            COALESCE(SUM(CASE WHEN uw.status='known' THEN 1 ELSE 0 END),0) known
     FROM words w
     LEFT JOIN user_words uw ON uw.word_id=w.id AND uw.user_id=?
     GROUP BY w.hsk_level ORDER BY w.hsk_level`
  ).bind(user.id).all();
  return results;
}

async function screenLevels(env, c, user) {
  const stats = await levelStats(env, user);
  const by = {};
  for (const s of stats) by[s.lv] = s;
  const rows = [];
  for (const lv of HSK_LEVELS) {
    const s = by[lv];
    if (!s || !s.total) continue;
    rows.push([btn(`HSK ${lv} · ${s.total} слов${s.known ? ` · выучено ${s.known}` : ""}`, `g:${lv}`)]);
  }
  rows.push([btn("« В меню", "m")]);
  return show(env, c, "📚 <b>Выбери уровень HSK</b>\n\nВ HSK 2–6 показаны только новые слова — то, чего ещё не было в HSK 1.", rows);
}

async function screenPacks(env, c, user, lv) {
  if (!HSK_LEVELS.includes(lv)) return screenLevels(env, c, user);
  const total = (await env.DB.prepare("SELECT COUNT(*) n FROM words WHERE hsk_level=?").bind(lv).first()).n;
  if (!total) return screenLevels(env, c, user);
  const packs = Math.ceil(total / PACK);
  const rows = [];
  let row = [];
  for (let i = 1; i <= packs; i++) {
    const from = (i - 1) * PACK + 1;
    const to = Math.min(i * PACK, total);
    row.push(btn(`${from}–${to}`, `p:${lv}:${i}`));
    if (row.length === 3) { rows.push(row); row = []; }
  }
  if (row.length) rows.push(row);
  rows.push([btn("« К уровням", "l")]);
  return show(env, c, `📚 <b>HSK ${lv} · наборы слов</b>\nВсего слов: ${total}. Выбери набор:`, rows);
}

async function packWords(env, lv, n) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM words WHERE hsk_level=? ORDER BY source_row LIMIT ? OFFSET ?"
  ).bind(lv, PACK, Math.max(0, (n - 1) * PACK)).all();
  return results;
}

async function screenPack(env, c, user, lv, n) {
  const words = await packWords(env, lv, n);
  if (!words.length) return screenPacks(env, c, user, lv);
  const ph = words.map(() => "?").join(",");
  const known = await env.DB.prepare(
    `SELECT COUNT(*) n FROM user_words uw
     WHERE uw.user_id=? AND uw.status='known' AND uw.word_id IN (${ph})`
  ).bind(user.id, ...words.map((w) => w.id)).first();
  const from = (n - 1) * PACK + 1, to = from + words.length - 1;
  const text = `📦 <b>HSK ${lv} · Набор ${n}</b> · слова ${from}–${to}\nВыучено: ${known.n} из ${words.length}`;
  return show(env, c, text, [
    [btn("🃏 Карточки", `c:${lv}:${n}:0`), btn("❓ Тест", `q:${lv}:${n}`)],
    [btn("« К наборам", `g:${lv}`)],
  ]);
}

async function screenCard(env, c, lv, n, i, reveal) {
  const words = await packWords(env, lv, n);
  const w = words[i];
  if (!w) {
    return show(env, c, "🎉 <b>Набор пройден!</b>\nТеперь проверь себя в тесте.", [
      [btn("❓ Тест", `q:${lv}:${n}`)],
      [btn("« К набору", `p:${lv}:${n}`)],
    ]);
  }
  let text = `🃏 <b>HSK ${lv} · Карточка ${i + 1}/${words.length}</b>\n\n<b>${esc(hz(w.hanzi))}</b> ${esc(w.emoji || "")}`;
  let rows;
  if (reveal) {
    text += `\n${esc(w.pinyin)}\n<i>${esc(w.meaning_ru)}</i>`;
    rows = [[btn("✅ Знаю", `k:${lv}:${n}:${i}:1`), btn("🔁 Повторить", `k:${lv}:${n}:${i}:0`)]];
  } else {
    text += "\n\nВспомни перевод и произношение";
    rows = [[btn("👁 Показать ответ", `r:${lv}:${n}:${i}`)]];
  }
  rows.push([btn("« К набору", `p:${lv}:${n}`)]);
  return show(env, c, text, rows);
}

async function answerCard(env, c, user, lv, n, i, ok) {
  const words = await packWords(env, lv, n);
  const w = words[i];
  if (w) await record(env, user, w.id, ok, ok ? 1 : 0, "card");
  return screenCard(env, c, lv, n, i + 1, false);
}

/* ---------- Тест / повторение ---------- */

async function screenQuiz(env, c, user, lv, n) {
  let w;
  if (lv > 0 && n > 0) {
    const words = await packWords(env, lv, n);
    if (!words.length) return screenPacks(env, c, user, lv);
    const ids = words.map((x) => x.id);
    const ph = ids.map(() => "?").join(",");
    const { results: st } = await env.DB.prepare(
      `SELECT word_id, recognition_score s FROM user_words WHERE user_id=? AND word_id IN (${ph})`
    ).bind(user.id, ...ids).all();
    const scores = new Map(st.map((r) => [r.word_id, r.s]));
    // weakest words first; shuffle before stable sort, so equal scores come in random order
    const shuffled = words.slice().sort(() => Math.random() - 0.5);
    shuffled.sort((a, b) => (scores.get(a.id) || 0) - (scores.get(b.id) || 0));
    w = shuffled[0];
  } else {
    lv = 0; n = 0; // повторение идёт по всем уровням
    w = await env.DB.prepare(
      `SELECT w.* FROM user_words uw JOIN words w ON w.id=uw.word_id
       WHERE uw.user_id=? AND uw.next_review_at <= datetime('now')
       ORDER BY uw.next_review_at LIMIT 1`
    ).bind(user.id).first();
    if (!w) {
      return show(env, c, "🎉 Сейчас нечего повторять!\nИзучи новые слова или загляни позже.", [
        [btn("📚 Учить слова", "l")],
        [btn("« В меню", "m")],
      ]);
    }
  }
  if (!w) return screenMenu(env, c, user);

  const { results: others } = await env.DB.prepare(
    "SELECT id, hanzi, pinyin, meaning_ru FROM words WHERE id != ? AND hsk_level = ? ORDER BY RANDOM() LIMIT 8"
  ).bind(w.id, w.hsk_level || 1).all();
  const seen = new Set([w.meaning_ru]);
  const distractors = [];
  for (const o of others) {
    if (seen.has(o.meaning_ru)) continue;
    seen.add(o.meaning_ru);
    distractors.push(o);
    if (distractors.length === 3) break;
  }

  const t = Math.random() < 0.5 ? 0 : 1; // 0: иероглиф→перевод, 1: перевод→иероглиф
  const options = [w, ...distractors].sort(() => Math.random() - 0.5);
  const question = t === 0
    ? `❓ Что означает <b>${esc(hz(w.hanzi))}</b>?`
    : `❓ Как по-китайски: <b>${esc(w.meaning_ru)}</b>?`;
  const rows = options.map((o) => [
    btn(t === 0 ? cut(o.meaning_ru, 45) : cut(`${hz(o.hanzi)} · ${o.pinyin}`, 45), `a:${lv}:${n}:${w.id}:${o.id}:${t}`),
  ]);
  rows.push([btn("« Назад", n > 0 ? `p:${lv}:${n}` : "m")]);
  const prefix = n > 0 ? `HSK ${lv} · Набор ${n}\n\n` : "🔁 <b>Повторение</b>\n\n";
  return show(env, c, prefix + question, rows);
}

async function answerQuiz(env, c, user, lv, n, wid, chosen, t) {
  const w = await env.DB.prepare("SELECT * FROM words WHERE id=?").bind(wid).first();
  if (!w) return screenMenu(env, c, user);
  const ok = wid === chosen;
  const xp = ok ? 5 : 0;
  await record(env, user, wid, ok, xp, t === 0 ? "meaning" : "recognition");
  const head = ok ? `✅ <b>Верно!</b> +${xp} XP` : "❌ <b>Неверно</b>";
  const text = `${head}\n\n<b>${esc(hz(w.hanzi))}</b> ${esc(w.emoji || "")}\n${esc(w.pinyin)} — <i>${esc(w.meaning_ru)}</i>`;
  return show(env, c, text, [
    [btn("▶ Дальше", `q:${lv}:${n}`)],
    [btn("« Назад", n > 0 ? `p:${lv}:${n}` : "m")],
  ]);
}

// Записать результат: оценка слова (0..5), интервал повторения, XP, дневная статистика
async function record(env, user, wordId, ok, xp, skill) {
  const cur = await env.DB.prepare(
    "SELECT recognition_score s FROM user_words WHERE user_id=? AND word_id=?"
  ).bind(user.id, wordId).first();
  const old = cur ? cur.s : 0;
  const score = ok ? Math.min(5, old + 1) : Math.max(0, old - 1);
  const status = score >= 4 ? "known" : "learning";
  const next = `+${INTERVAL_MIN[score]} minutes`;

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO user_words(user_id, word_id, status, recognition_score, correct_count, error_count, next_review_at, updated_at)
       VALUES(?,?,?,?,?,?, datetime('now', ?), datetime('now'))
       ON CONFLICT(user_id, word_id) DO UPDATE SET
         status=excluded.status,
         recognition_score=excluded.recognition_score,
         correct_count=correct_count+excluded.correct_count,
         error_count=error_count+excluded.error_count,
         next_review_at=excluded.next_review_at,
         updated_at=excluded.updated_at`
    ).bind(user.id, wordId, status, score, ok ? 1 : 0, ok ? 0 : 1, next),
    env.DB.prepare(
      "INSERT INTO user_word_events(user_id, word_id, skill, is_correct) VALUES(?,?,?,?)"
    ).bind(user.id, wordId, skill, ok ? 1 : 0),
    env.DB.prepare("UPDATE users SET xp = xp + ? WHERE id=?").bind(xp, user.id),
    env.DB.prepare(
      `INSERT INTO user_daily_stats(user_id, stat_date, xp_earned, answers_total, answers_correct, words_reviewed)
       VALUES(?, date('now'), ?, 1, ?, 1)
       ON CONFLICT(user_id, stat_date) DO UPDATE SET
         xp_earned=xp_earned+excluded.xp_earned,
         answers_total=answers_total+1,
         answers_correct=answers_correct+excluded.answers_correct,
         words_reviewed=words_reviewed+1`
    ).bind(user.id, xp, ok ? 1 : 0),
  ]);
}

/* ---------- Прогресс ---------- */

async function screenProgress(env, c, user) {
  const u = await env.DB.prepare("SELECT xp, streak FROM users WHERE id=?").bind(user.id).first();
  const s = await env.DB.prepare(
    `SELECT COUNT(*) total,
            COALESCE(SUM(status='known'),0) known,
            COALESCE(SUM(correct_count),0) ok,
            COALESCE(SUM(error_count),0) bad,
            COALESCE(SUM(next_review_at <= datetime('now')),0) due
     FROM user_words WHERE user_id=?`
  ).bind(user.id).first();
  const total = await totalWords(env);
  const answers = s.ok + s.bad;
  const acc = answers ? Math.round((s.ok / answers) * 100) : 0;
  const lvStats = await levelStats(env, user);
  const byLevel = lvStats.filter((r) => r.total).map((r) => `HSK ${r.lv}: ${r.known}/${r.total}`).join(" · ");
  const text =
    `📊 <b>Мой прогресс</b>\n\n` +
    `⭐ XP: <b>${u.xp}</b>\n` +
    `🔥 Серия дней: <b>${u.streak}</b>\n` +
    `📖 Слов начато: <b>${s.total}</b> из ${total}\n` +
    `✅ Выучено: <b>${s.known}</b>\n` +
    `🔁 Ждут повторения: <b>${s.due}</b>\n` +
    `🎯 Точность ответов: <b>${acc}%</b>` +
    (byLevel ? `\n\n📚 По уровням:\n${byLevel}` : "");
  return show(env, c, text, [
    [btn("🔁 Повторение", "q:0:0")],
    [btn("« В меню", "m")],
  ]);
}

/* ---------- Мини-приложение: API ---------- */

const jsonResp = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

// Проверка подписи Telegram (initData), чтобы нельзя было писать прогресс за другого человека
async function verifyInitData(initData, token) {
  if (!initData || typeof initData !== "string") return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dcs = [...params.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("\n");
  const enc = new TextEncoder();
  const hmac = async (key, data) => {
    const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
  };
  const secret = await hmac(enc.encode("WebAppData"), token);
  const hex = [...(await hmac(secret, dcs))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== hash.length) return null;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ hash.charCodeAt(i);
  if (diff !== 0) return null;
  const age = Date.now() / 1000 - Number(params.get("auth_date") || 0);
  if (!(age < 172800)) return null; // не старше 48 часов
  try { return JSON.parse(params.get("user")); } catch { return null; }
}

async function apiRoute(req, url, env) {
  if (url.pathname === "/api/words" && req.method === "GET") {
    await ensureSeed(env);
    const { results } = await env.DB.prepare(
      "SELECT id, source_row, hanzi, pinyin, meaning_ru, emoji, hsk_level, pos, example_zh, example_pinyin, example_ru FROM words ORDER BY source_row"
    ).all();
    const withLessons = results.map((w) => {
      const level = Number(w.hsk_level) || 1;
      const clean = hz(w.hanzi);
      const lessons = level > 1 ? ((NEW_LESSONS[level] && NEW_LESSONS[level].get(clean)) || []) : (LESSONS[clean] || []);
      return {
        id: w.id, source_row: w.source_row, hanzi: w.hanzi, pinyin: w.pinyin,
        meaning_ru: w.meaning_ru, emoji: w.emoji || "", level, lessons,
        pos: w.pos || "", example_zh: w.example_zh || "", example_pinyin: w.example_pinyin || "", example_ru: w.example_ru || "",
      };
    });
    return new Response(JSON.stringify(withLessons), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300" },
    });
  }
  if (url.pathname === "/api/content" && req.method === "GET") {
    return new Response(CONTENT_JSON, {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=300" },
    });
  }
  if (req.method !== "POST") return jsonResp({ error: "method" }, 405);
  if (Number(req.headers.get("content-length") || 0) > 500000) return jsonResp({ error: "too large" }, 413);

  let body;
  try { body = await req.json(); } catch { return jsonResp({ error: "bad json" }, 400); }
  const tgUser = await verifyInitData(body.initData, env.BOT_TOKEN);
  if (!tgUser || !tgUser.id) return jsonResp({ error: "unauthorized" }, 401);
  const user = await getUser(env, tgUser);

  if (url.pathname === "/api/me") {
    const { results } = await env.DB.prepare(
      "SELECT word_id, recognition_score s, (next_review_at <= datetime('now')) AS due FROM user_words WHERE user_id=?"
    ).bind(user.id).all();
    const scores = {};
    const due = [];
    for (const r of results) { scores[r.word_id] = r.s; if (r.due) due.push(r.word_id); }
    const t = await todayStats(env, user.id);
    return jsonResp({ user: { name: user.first_name, xp: user.xp, streak: user.streak }, scores, due, today: t });
  }

  if (url.pathname === "/api/progress") {
    const out = await applyProgress(env, user, body);
    return jsonResp(out);
  }
  return jsonResp({ error: "not found" }, 404);
}

const GAMES = ["mix", "word", "meaning", "picture", "match", "memory", "build", "learn", "review", "gap", "dialogue", "today", "weak", "opened", "text"];

// Записать результаты раунда: оценки слов, интервалы повторения, XP, статистика дня.
// Всё сделано в нескольких запросах (у D1 есть лимит запросов на один вызов воркера).
async function applyProgress(env, user, body) {
  const game = GAMES.includes(body.game) ? body.game : "app";
  const bonus = Math.max(0, Math.min(20, parseInt(body.bonus_xp, 10) || 0));
  const raw = Array.isArray(body.results) ? body.results.slice(0, 6000) : [];
  const items = [];
  for (const r of raw) {
    const id = Number(r && r.id);
    if (Number.isInteger(id) && id > 0) items.push({ id, ok: !!r.ok });
  }

  const ids = [...new Set(items.map((r) => r.id))];
  const state = new Map(); // id -> { score, c, e }
  const valid = [];
  const old = new Map();
  if (ids.length) {
    // D1: не больше 100 связанных параметров на запрос → читаем пачками по 80.
    for (let i = 0; i < ids.length; i += 80) {
      const part = ids.slice(i, i + 80);
      const ph = part.map(() => "?").join(",");
      const ex = await env.DB.prepare(`SELECT id FROM words WHERE id IN (${ph})`).bind(...part).all();
      for (const r of ex.results) valid.push(r.id);
      const cur = await env.DB.prepare(
        `SELECT word_id, recognition_score s FROM user_words WHERE user_id=? AND word_id IN (${ph})`
      ).bind(user.id, ...part).all();
      for (const r of cur.results) old.set(r.word_id, r.s);
    }
    const validSet = new Set(valid);
    for (const it of items) {
      if (!validSet.has(it.id)) continue;
      const st = state.get(it.id) || { score: old.get(it.id) ?? 0, c: 0, e: 0 };
      if (it.ok) { st.c++; st.score = Math.min(5, st.score + 1); }
      else { st.e++; st.score = Math.max(0, st.score - 1); }
      state.set(it.id, st);
    }
  }

  const validSet = new Set(valid);
  const good = items.filter((r) => r.ok && validSet.has(r.id)).length;
  const total = items.filter((r) => validSet.has(r.id)).length;
  const gained = good * 3 + bonus;

  const stmts = [];
  if (state.size) {
    const rows = [...state.entries()];
    // 14 строк × 7 параметров = 98 (лимит D1 — 100).
    for (let i = 0; i < rows.length; i += 14) {
      const part = rows.slice(i, i + 14);
      const vals = part.map(() => "(?,?,?,?,?,?,datetime('now', ?),datetime('now'))").join(",");
      const args = [];
      for (const [id, st] of part) {
        args.push(user.id, id, st.score >= 4 ? "known" : "learning", st.score, st.c, st.e, `+${INTERVAL_MIN[st.score]} minutes`);
      }
      stmts.push(env.DB.prepare(
        `INSERT INTO user_words(user_id, word_id, status, recognition_score, correct_count, error_count, next_review_at, updated_at)
         VALUES ${vals}
         ON CONFLICT(user_id, word_id) DO UPDATE SET
           status=excluded.status,
           recognition_score=excluded.recognition_score,
           correct_count=correct_count+excluded.correct_count,
           error_count=error_count+excluded.error_count,
           next_review_at=excluded.next_review_at,
           updated_at=excluded.updated_at`
      ).bind(...args));
    }

    const validItems = items.filter((r) => validSet.has(r.id));
    for (let i = 0; i < validItems.length; i += 24) {
      const part = validItems.slice(i, i + 24);
      const evVals = part.map(() => "(?,?,?,?)").join(",");
      const evArgs = [];
      for (const it of part) evArgs.push(user.id, it.id, `app_${game}`, it.ok ? 1 : 0);
      stmts.push(env.DB.prepare(
        `INSERT INTO user_word_events(user_id, word_id, skill, is_correct) VALUES ${evVals}`
      ).bind(...evArgs));
    }
  }
  if (gained > 0 || total > 0) {
    stmts.push(env.DB.prepare("UPDATE users SET xp = xp + ? WHERE id=?").bind(gained, user.id));
    stmts.push(env.DB.prepare(
      `INSERT INTO user_daily_stats(user_id, stat_date, xp_earned, answers_total, answers_correct, words_reviewed)
       VALUES(?, date('now'), ?, ?, ?, ?)
       ON CONFLICT(user_id, stat_date) DO UPDATE SET
         xp_earned=xp_earned+excluded.xp_earned,
         answers_total=answers_total+excluded.answers_total,
         answers_correct=answers_correct+excluded.answers_correct,
         words_reviewed=words_reviewed+excluded.words_reviewed`
    ).bind(user.id, gained, total, good, state.size));
  }
  for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));

  const u = await env.DB.prepare("SELECT xp, streak FROM users WHERE id=?").bind(user.id).first();
  const scores = {};
  for (const [id, st] of state) scores[id] = st.score;
  return { gained, scores, user: { name: user.first_name, xp: u.xp, streak: u.streak }, today: await todayStats(env, user.id) };
}

// Дневная статистика для блока «Сегодня»: уникальные слова за сегодня,
// количество ответов и правильных, плюс XP из user_daily_stats.
async function todayStats(env, userId) {
  const t = await env.DB.prepare(
    "SELECT COUNT(DISTINCT word_id) w, COUNT(*) a, COALESCE(SUM(is_correct),0) c FROM user_word_events WHERE user_id=? AND date(created_at)=date('now')"
  ).bind(userId).first();
  const d = await env.DB.prepare(
    "SELECT xp_earned xp FROM user_daily_stats WHERE user_id=? AND stat_date=date('now')"
  ).bind(userId).first();
  return { words: Number(t && t.w) || 0, answers: Number(t && t.a) || 0, correct: Number(t && t.c) || 0, xp: Number(d && d.xp) || 0 };
}
