import { cp, mkdir, writeFile } from 'node:fs/promises';
await mkdir('dist', {recursive:true});
await cp('public', 'dist', {recursive:true});
await writeFile('dist/config.js', 'window.SHIPPROOF_API = '+JSON.stringify(process.env.SHIPPROOF_API_URL || '')+';\n');
