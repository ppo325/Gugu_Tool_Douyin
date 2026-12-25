import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

export class AchievementAssets {
  constructor(directory) {
    this.directory = directory;
    this.catalog = JSON.parse(readFileSync(join(directory, 'icons.json')));
    this.icons = new Map(this.catalog.map(row => [row[0], row]));
  }

  sprite(key) {
    if (key === 'frame') return this.frame ??= readFileSync(join(this.directory, 'advancement.png'));
    const entry = this.icons.get(key);
    if (!entry) return null;
    const [, , offset, size] = entry;
    this.iconBytes ??= readFileSync(join(this.directory, 'icons.bin'));
    return this.iconBytes.subarray(offset, offset + size);
  }

  text(frame, name) {
    this.font ??= JSON.parse(gunzipSync(readFileSync(join(this.directory, 'font.json.gz'))));
    const {glyphs, headings} = this.font;
    const heading = headings[frame];
    const subset = Object.fromEntries([...new Set(heading + name + '…')].map(char => [
      char, glyphs[char] ?? [6, 0, 1, 5, 31, 17, 17, 17, 17, 17, 31]
    ]));
    return {heading, glyphs: subset};
  }

  search(query) {
    return this.catalog.filter(([key, name]) => key.includes(query) || name.toLowerCase().includes(query))
      .sort((a, b) => Number(b[1].toLowerCase() === query) - Number(a[1].toLowerCase() === query))
      .slice(0, 64).map(([key, name]) => ({key, name}));
  }
}
