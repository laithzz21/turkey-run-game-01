// Turkey Run: Escape the Dinner Table — the entry program (Node 22, standard library only).
//
// It hands the game in: it copies this repository's game/ and screenshots/ into the
// output directory and writes output/dossier.json with the vendored make.fun library,
// exactly as the competition's rules ask. It reads nothing but this repository and
// writes nothing but the output directory.
//
// Output directory, first one that works:
//   1. $MAKEFUN_OUTPUT_DIR — the directory the grader hands the program.
//   2. $MAKEFUN_OUTPUT — accepted as a directory path too.
//   3. /output — the grader's own default.
//   4. A fresh per-entry directory under the system temp dir, created here.
// Every step is tried inside a try/catch: a read-only or missing location falls
// through to the next, so the program never writes into the repository itself and
// never assumes a path exists before it creates it.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

// The caps the scorer's gate.json hands buildDossier: the dossier text cap shapes
// the bytes; the rest only refuse an entry the scorer would refuse.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

// Try one output directory: create it and hand the entry in there. Throws on any
// failure so the caller can fall through to the next candidate.
function writeEntryTo(out: string): string {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  return sha256Hex(dossier);
}

// The output directories to try, best first: the environment's, then the
// grader's own /output, then a fresh per-entry directory under the system temp dir.
function outputCandidates(): string[] {
  const fromEnv = (name: string): string | null => {
    const value = process.env[name];
    return value !== undefined && value.trim() !== '' ? value : null;
  };
  const candidates: string[] = [];
  const dirVar = fromEnv('MAKEFUN_OUTPUT_DIR');
  if (dirVar !== null) candidates.push(dirVar);
  const fileVar = fromEnv('MAKEFUN_OUTPUT');
  if (fileVar !== null) candidates.push(fileVar);
  candidates.push('/output');
  try {
    candidates.push(mkdtempSync(join(tmpdir(), 'makefun-turkey-run-')));
  } catch {
    // The temp dir itself is unavailable; /output or an env dir is the only hope.
  }
  return candidates;
}
// Walk the candidates in order until one hands the entry in. Each attempt is
// tried inside a try/catch: a read-only or missing location falls through to the
// next, so the program never writes into the repository itself and never assumes
// a path exists before it creates it.
function resolveOutputDir(): string {
  let lastError: unknown = null;
  for (const candidate of outputCandidates()) {
    try {
      const hash = writeEntryTo(candidate);
      const dossierBytes = readFileSync(join(candidate, 'dossier.json'));
      console.log(`output: ${candidate}`);
      console.log(`game: ${countFiles(join(candidate, 'game'))} files`);
      console.log(`screenshots: ${countFiles(join(candidate, 'screenshots'))} files`);
      console.log(`dossier sha256: ${hash} (${dossierBytes.length} bytes)`);
      return candidate;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('no writable output directory');
}

// How many files a directory tree holds, for the run summary above.
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

resolveOutputDir();
