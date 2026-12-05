#!/usr/bin/env node
/**
 * Prepare a local (gitignored path) SQL upsert that copies the current Vercel
 * production COMPANY_INQUIRY_HMAC_SECRET into company.runtime_secrets.
 *
 * Never prints the secret. Never writes under the git work tree.
 *
 * Usage:
 *   node scripts/prepare-inquiry-hmac-sync.mjs
 * Then open the printed SQL file path and run it in Supabase SQL Editor
 * (project Waka-pos / ljaedextsenbkxzzgxcg). Delete the file afterwards.
 */
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const pullPath = join(tmpdir(), `dkasu-prod-env-${process.pid}.pull`);
const sqlPath = join(tmpdir(), `dkasu-inquiry-hmac-sync-${process.pid}.sql`);

const pull = spawnSync(
  'vercel',
  ['env', 'pull', pullPath, '--environment', 'production', '--yes'],
  { encoding: 'utf8' },
);
if (pull.status !== 0) {
  console.error('vercel env pull failed');
  process.exit(1);
}

const vals = {};
for (const line of readFileSync(pullPath, 'utf8').split(/\n/)) {
  if (!line || line.startsWith('#') || !line.includes('=')) continue;
  const i = line.indexOf('=');
  let v = line.slice(i + 1);
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    v = v
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  vals[line.slice(0, i)] = v;
}

try {
  unlinkSync(pullPath);
} catch {
  /* ignore */
}

const secret = vals.COMPANY_INQUIRY_HMAC_SECRET;
if (!secret || secret.length < 32) {
  console.error('COMPANY_INQUIRY_HMAC_SECRET missing or too short in Vercel production');
  process.exit(1);
}

const fingerprint = createHash('sha256').update(secret, 'utf8').digest('hex').slice(0, 8);
const escaped = secret.replace(/'/g, "''");
const sql = `-- DKASU inquiry HMAC sync (generated locally; delete after use)
-- Vercel secret fingerprint (sha256_8)=${fingerprint} length=${secret.length}
insert into company.runtime_secrets (key, value)
values ('inquiry_hmac_secret', '${escaped}')
on conflict (key) do update
  set value = excluded.value,
      updated_at = now();

-- Verify without reading the secret value:
select key,
       char_length(value) as len,
       left(encode(digest(value, 'sha256'), 'hex'), 8) as sha8,
       updated_at
from company.runtime_secrets
where key = 'inquiry_hmac_secret';
`;

writeFileSync(sqlPath, sql, { mode: 0o600 });
console.log(
  JSON.stringify(
    {
      ok: true,
      sqlPath,
      vercelFingerprintSha8: fingerprint,
      vercelSecretLength: secret.length,
      supabaseProject: 'ljaedextsenbkxzzgxcg',
      instructions: [
        'Open Supabase Dashboard → project Waka-pos (ljaedextsenbkxzzgxcg) → SQL Editor',
        `Paste and run the SQL file at: ${sqlPath}`,
        'Confirm len >= 32 and sha8 matches vercelFingerprintSha8',
        'Delete the SQL file from disk',
        'Submit a labeled test enquiry on https://www.dkasu.com/contact',
      ],
    },
    null,
    2,
  ),
);

void randomBytes;
