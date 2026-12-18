import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';

const STORE = getStore({ name: 'day23-eve', consistency: 'strong' });
const KEY = 'content';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...CORS_HEADERS,
    },
  });

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method === 'GET') {
    try {
      const data = await STORE.get(KEY, { type: 'json' });
      return json(data || {});
    } catch (err) {
      console.error('day23 GET error:', err);
      return json({ error: 'read_failed' }, 500);
    }
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: 'invalid_json' }, 400);
    }

    const fields = [
      'reason',
      'letter',
      'phrase_pl',
      'phrase_it',
      'phrase_sd',
      'song_title',
      'song_artist',
      'song_reason',
    ];

    const payload = {};
    for (const f of fields) {
      payload[f] = typeof body[f] === 'string' ? body[f] : '';
    }
    payload.updatedAt = new Date().toISOString();

    try {
      await STORE.setJSON(KEY, payload);

      await sendBackupEmail(payload).catch((e) =>
        console.error('day23 email backup failed:', e)
      );

      return json({ ok: true, updatedAt: payload.updatedAt });
    } catch (err) {
      console.error('day23 POST error:', err);
      return json({ error: 'write_failed' }, 500);
    }
  }

  return json({ error: 'method_not_allowed' }, 405);
};

async function sendBackupEmail(data) {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    BACKUP_EMAIL,
  } = process.env;

  if (!SMTP_HOST || !BACKUP_EMAIL) return;

  const port = Number(SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  const text = [
    'Day 23 — Now it is your time',
    '============================',
    '',
    'Reason:',
    data.reason || '(empty)',
    '',
    'Letter:',
    data.letter || '(empty)',
    '',
    'Phrase PL: ' + (data.phrase_pl || '(empty)'),
    'Phrase IT: ' + (data.phrase_it || '(empty)'),
    'Phrase SD: ' + (data.phrase_sd || '(empty)'),
    '',
    'Song: ' + (data.song_title || '(empty)') + ' — ' + (data.song_artist || '(empty)'),
    'Why this song: ' + (data.song_reason || '(empty)'),
    '',
    'Updated: ' + data.updatedAt,
  ].join('\n');

  await transporter.sendMail({
    from: SMTP_USER || BACKUP_EMAIL,
    to: BACKUP_EMAIL,
    subject: 'Day 23 backup — Now it is your time',
    text,
  });
}