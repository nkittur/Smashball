// Run before every deploy: node stamp.mjs
// Tags every script URL with a hash of all the scripts, so a phone can never mix old files with new ones.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dir = new URL('./public/', import.meta.url), js = readdirSync(dir).filter(f => f.endsWith('.js')).sort();
const read = f => readFileSync(new URL(f, dir), 'utf8');
const TAG = /((?:from '\.\/|(?:src|href)="\/)[a-z]+\.js)(?:\?v=[0-9a-f]+)?(?=['"])/g;
export const version = createHash('sha256').update(js.map(f => read(f).replace(TAG, '$1')).join('\0')).digest('hex').slice(0, 10);
export const files = [...js, 'index.html'], stamped = f => read(f).replace(TAG, `$1?v=${version}`), fresh = f => read(f) === stamped(f);
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { for (const f of files) if (!fresh(f)) writeFileSync(new URL(f, dir), stamped(f)); console.log(version); }
