// Lantern Duel — a trick-taking card game (Node 22, standard library only).
//
// The game itself is game/index.html: one self-contained page where you duel Mira
// the fox over five rounds of trick-taking — follow suit, spend trumps wisely,
// build streaks, and light three lanterns to win the festival night. It runs
// offline in any desktop or mobile browser; open game/index.html to play.
//
// This entrypoint hands the entry in: it copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there with
// the vendored make.fun library, which is the summary the judge reads.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError } from './vendor/makefun-game.ts';
import { INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots, none over 256 KiB, and
// the game tree well inside the output entry/size limits. Refusing early here,
// with the offending path named, beats a silent refusal inside the grader.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Lantern Duel: game/ and screenshots/ copied, dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

/** Explain a dossier refusal in plain words, naming the likely culprits. */
function refusalReport(dir: string, caps: DossierCaps, err: Error): string {
  const lines: string[] = [`main.ts: no dossier.json written: ${err.message}`];
  const n = (v: number): string => v.toLocaleString('en-US');
  try {
    const indexPath = join(dir, 'game', 'index.html');
    if (!existsSync(indexPath)) {
      lines.push('  dossier: game/index.html is missing (the page a browser opens)');
    } else {
      const bytes = lstatSync(indexPath).size;
      if (bytes > INDEX_HTML_MAX_BYTES) {
        lines.push(`  dossier cap: game/index.html is ${n(bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
      }
    }
    const shotsDir = join(dir, 'screenshots');
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
      lines.push('  dossier: screenshots/ is missing (it holds 3 or 4 PNG/JPEG screenshots)');
    } else {
      const shots = readdirSync(shotsDir, { withFileTypes: true })
        .filter((e) => e.isFile() && !e.name.startsWith('.'))
        .map((e) => e.name)
        .sort();
      if (shots.length === 0) lines.push('  dossier: screenshots/ holds no image');
      if (shots.length > maxShots) {
        lines.push(`  dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
      }
      const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      for (const name of shots) {
        const path = join(shotsDir, name);
        const bytes = lstatSync(path).size;
        if (bytes > maxShotBytes) {
          lines.push(`  dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
        }
        const head = Buffer.alloc(8);
        const fd = openSync(path, 'r');
        try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
        const isPng = head.equals(pngMagic);
        const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
        if (!isPng && !isJpeg) lines.push(`  dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  } catch {
    // A file vanished mid-check; buildDossier's own message above still stands.
  }
  return lines.join('\n');
}
