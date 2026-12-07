// Lantern Tide — the hand-in program (Node 22, standard library only).
// It copies this directory's game/ and screenshots/ into the output
// directory and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
// The output directory itself is never removed — only its contents are
// emptied first, so a stray file from an earlier run can never ride along
// and the program never deletes a directory it did not create.

import { closeSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Empty a directory's contents without removing the directory itself. */
function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

emptyDir(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (from the kit's gate): only text_max_bytes shapes the
// dossier's bytes; the others refuse an entry the scorer would refuse — more
// than 4 screenshots or one over 256 KiB; more than 993 entries in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${out} (${caps.text_max_bytes} text cap)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, caps, err));
  process.exitCode = 1;
}

// ---- refusal report: what is wrong with this entry, in plain lines ----

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function isPngOrJpeg(bytes: Uint8Array): boolean {
  if (bytes.length >= 8 && PNG_MAGIC.every((b, i) => bytes[i] === b)) return true;
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each.
 * buildDossier stops at its first refusal; this lists them all, so one run
 * names everything to fix. It reads only directory listings and each
 * screenshot's first bytes.
 */
function refusalReport(dir: string, caps: DossierCaps, firstErr: Error): string {
  const problems: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  // game/: walk it the way the dossier does and check the caps.
  const gameDir = join(dir, 'game');
  let entries = 0;
  let totalBytes = 0;
  let sawIndex = false;
  let indexBytes = 0;
  const walk = (rel: string): void => {
    let listing;
    try {
      listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      problems.push(`game/${rel === '' ? '' : `${rel}/`} cannot be read`);
      return;
    }
    for (const e of listing) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
        problems.push(`game/${path}: path is ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes ?? 1000)})`);
      }
      if (e.isDirectory()) {
        if (path === 'index.html') problems.push('game/index.html is a directory, not the page');
        walk(path);
      } else if (e.isFile()) {
        const size = statSync(join(gameDir, path)).size;
        totalBytes += size;
        if (path === 'index.html') {
          sawIndex = true;
          indexBytes = size;
        }
      } else {
        problems.push(`game/${path}: a symbolic link or special file (game/ holds plain files only)`);
      }
    }
  };
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (the playable game, its index.html at its root)');
  } else {
    walk('');
    if (!sawIndex) problems.push('game/index.html is missing (the page a browser opens)');
    else if (indexBytes > 1024 * 1024) problems.push(`game/index.html is ${fmt(indexBytes)} bytes (max 1,048,576)`);
    if (entries > (caps.game_max_files ?? 993)) problems.push(`game/ holds ${fmt(entries)} files and directories (max ${fmt(caps.game_max_files ?? 993)})`);
    if (totalBytes > (caps.game_max_bytes ?? 50331648)) problems.push(`game/ files come to ${fmt(totalBytes)} bytes (max ${fmt(caps.game_max_bytes ?? 50331648)})`);
  }

  // screenshots/: count, size and magic bytes.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = caps.screenshots?.max ?? 4;
  const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing (it holds the game screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) problems.push(`screenshots/ has ${shots.length} files (max ${maxShots})`);
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > maxShotBytes) problems.push(`screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      const head = new Uint8Array(8);
      const fd = openSync(join(shotsDir, name));
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!isPngOrJpeg(head)) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }

  const head = `main.ts: no dossier.json written — buildDossier refuses this entry${problems.length === 1 ? ' (1 reason)' : ` (${problems.length} reasons)`}:`;
  return [head, ...problems.map((p) => `  ${p}`), `(buildDossier stopped at the first it met: ${firstErr.message})`].join('\n');
}
