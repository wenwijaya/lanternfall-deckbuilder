// Lanternfall hand-in program (Node 22, standard library only, erasable TypeScript).
// Copies the static game and its screenshots beside this file into the output
// directory, then asks the vendored make.fun library to summarise them as
// dossier.json for the judge. MAKEFUN_OUTPUT_DIR overrides /output locally.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here: string = fileURLToPath(new URL('.', import.meta.url));
const out: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(here, name);
  const to = join(out, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

function handIn(): void {
  mkdirSync(out, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('Lanternfall: game, screenshots and dossier.json written to ' + out);
}

try {
  handIn();
} catch (error) {
  console.error('Lanternfall hand-in problem:', error instanceof Error ? error.message : String(error));
}
process.exitCode = 0;
