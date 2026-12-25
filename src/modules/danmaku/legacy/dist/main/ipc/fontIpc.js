import { execFile } from "node:child_process";
import { open, readdir } from "node:fs/promises";
import { join, parse } from "node:path";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);
const fallbackFonts = [
    "system-ui",
    "Microsoft YaHei UI",
    "Microsoft YaHei",
    "SimHei",
    "SimSun",
    "Arial",
    "Segoe UI"
];
const fontExtensions = new Set([".ttf", ".ttc", ".otf"]);
let systemFontsCache;
let systemFontsPromise;
async function queryRegistryFonts(root, source) {
    const registryPath = `Registry::${root}\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts`;
    const script = [
        "$OutputEncoding = [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false);",
        `$item = Get-Item -LiteralPath '${registryPath}';`,
        "$item.GetValueNames() | ConvertTo-Json -Compress"
    ].join(" ");
    const { stdout } = await execFileAsync("powershell.exe", [
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-Command",
        script
    ]);
    return parseRegistryFontNames(stdout)
        .filter((name) => Boolean(name))
        .map((name) => name
        .replace(/\s*\(TrueType\)$/u, "")
        .replace(/\s*\(OpenType\)$/u, "")
        .trim())
        .filter(Boolean)
        .map((name) => ({ name, source }));
}
function parseRegistryFontNames(stdout) {
    const trimmed = stdout.trim();
    if (!trimmed)
        return [];
    try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed : [parsed];
    }
    catch {
        return trimmed.split(/\r?\n/u).map((line) => line.trim());
    }
}
function decodeUtf16Be(buffer) {
    const chars = [];
    for (let index = 0; index + 1 < buffer.length; index += 2) {
        chars.push(buffer.readUInt16BE(index));
    }
    return String.fromCharCode(...chars);
}
function cleanFontName(name) {
    return name.replace(/\0/gu, "").replace(/\s+/gu, " ").trim();
}
function decodeNameRecord(buffer, platformId) {
    if (platformId === 0 || platformId === 3) {
        return cleanFontName(decodeUtf16Be(buffer));
    }
    return cleanFontName(buffer.toString("latin1"));
}
function scoreNameRecord(nameId, platformId, languageId) {
    const nameScore = nameId === 16 ? 0 : nameId === 1 ? 10 : nameId === 4 ? 20 : 100;
    const platformScore = platformId === 3 ? 0 : platformId === 0 ? 5 : 20;
    const languageScore = languageId === 0x0804 ? 0 : languageId === 0x0404 ? 1 : languageId === 0x0c04 ? 2 : languageId === 0x0409 ? 5 : 10;
    return nameScore + platformScore + languageScore;
}
function readTag(buffer, offset) {
    if (offset < 0 || offset + 4 > buffer.length)
        return "";
    return buffer.toString("ascii", offset, offset + 4);
}
function getFirstFontOffset(buffer) {
    if (readTag(buffer, 0) !== "ttcf")
        return 0;
    if (buffer.length < 16)
        return null;
    const fontCount = buffer.readUInt32BE(8);
    if (fontCount < 1 || buffer.length < 16)
        return null;
    const firstOffset = buffer.readUInt32BE(12);
    return firstOffset;
}
// buffer contains only the name table, never glyph data or a complete font file.
function extractFontFamilyName(buffer) {
    if (buffer.length < 6)
        return null;
    const tableStart = 0;
    const recordCount = buffer.readUInt16BE(tableStart + 2);
    const storageStart = tableStart + buffer.readUInt16BE(tableStart + 4);
    const candidates = [];
    for (let index = 0; index < recordCount; index += 1) {
        const recordOffset = tableStart + 6 + index * 12;
        if (recordOffset + 12 > buffer.length)
            break;
        const platformId = buffer.readUInt16BE(recordOffset);
        const languageId = buffer.readUInt16BE(recordOffset + 4);
        const nameId = buffer.readUInt16BE(recordOffset + 6);
        const byteLength = buffer.readUInt16BE(recordOffset + 8);
        const stringOffset = buffer.readUInt16BE(recordOffset + 10);
        const stringStart = storageStart + stringOffset;
        const stringEnd = stringStart + byteLength;
        if (![1, 4, 16].includes(nameId) || stringStart < tableStart || stringEnd > buffer.length)
            continue;
        const name = decodeNameRecord(buffer.subarray(stringStart, stringEnd), platformId);
        if (!name)
            continue;
        candidates.push({ name, score: scoreNameRecord(nameId, platformId, languageId) });
    }
    candidates.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name, "zh-CN"));
    return candidates[0]?.name ?? null;
}
async function readFontBytes(handle, position, length) {
    // Malformed installed fonts must not request arbitrary allocations.
    if (length < 0 || length > 1024 * 1024) throw new Error("Font metadata is too large");
    const buffer = Buffer.alloc(length);
    let offset = 0;
    while (offset < length) {
        const { bytesRead } = await handle.read(buffer, offset, length - offset, position + offset);
        if (!bytesRead) throw new Error("Incomplete font metadata");
        offset += bytesRead;
    }
    return buffer;
}
async function getFontFileName(path, fallbackName) {
    let handle;
    try {
        handle = await open(path, "r");
        const header = await readFontBytes(handle, 0, 16);
        const fontOffset = getFirstFontOffset(header);
        if (fontOffset === null) return fallbackName;
        const fontHeader = fontOffset === 0 ? header : await readFontBytes(handle, fontOffset, 12);
        const tableCount = fontHeader.readUInt16BE(4);
        const tables = await readFontBytes(handle, fontOffset + 12, tableCount * 16);
        for (let offset = 0; offset < tables.length; offset += 16) {
            if (readTag(tables, offset) !== "name") continue;
            const position = tables.readUInt32BE(offset + 8), length = tables.readUInt32BE(offset + 12);
            return extractFontFamilyName(await readFontBytes(handle, position, length)) ?? fallbackName;
        }
        return fallbackName;
    }
    catch {
        return fallbackName;
    }
    finally {
        await handle?.close().catch(() => undefined);
    }
}
async function scanUserFontFiles() {
    const fontDir = join(process.env.LOCALAPPDATA ?? "", "Microsoft", "Windows", "Fonts");
    try {
        const entries = await readdir(fontDir, { withFileTypes: true });
        const fontFiles = entries
            .filter((entry) => entry.isFile())
            .map((entry) => parse(entry.name))
            .filter((file) => fontExtensions.has(file.ext.toLowerCase()));
        const fonts = [];
        // A large personal font library used to launch hundreds of whole-file reads at startup.
        for (let index = 0; index < fontFiles.length; index += 4) {
            fonts.push(...await Promise.all(fontFiles.slice(index, index + 4).map(async (file) => ({
                name: cleanFontName(await getFontFileName(join(fontDir, file.base), file.name.replace(/[-_]+/gu, " "))),
                source: "user"
            }))));
        }
        return fonts.filter((font) => Boolean(font.name));
    }
    catch {
        return [];
    }
}
function dedupeFonts(fonts) {
    const byName = new Map();
    for (const font of fonts) {
        const key = font.name.toLocaleLowerCase("zh-CN");
        const existing = byName.get(key);
        if (!existing || font.source === "user") {
            byName.set(key, font);
        }
    }
    return [...byName.values()].sort((a, b) => {
        if (a.source !== b.source)
            return a.source === "user" ? -1 : 1;
        return a.name.localeCompare(b.name, "zh-CN");
    });
}
async function loadSystemFonts() {
    if (process.platform !== "win32") {
        return fallbackFonts.map((name) => ({ name, source: "system" }));
    }
    try {
        const [systemFonts, userRegistryFonts, userFileFonts] = await Promise.all([
            queryRegistryFonts("HKLM", "system").catch(() => []),
            queryRegistryFonts("HKCU", "user").catch(() => []),
            scanUserFontFiles()
        ]);
        return dedupeFonts([
            ...fallbackFonts.map((name) => ({ name, source: "system" })),
            ...systemFonts,
            ...userRegistryFonts,
            ...userFileFonts
        ]);
    }
    catch {
        return fallbackFonts.map((name) => ({ name, source: "system" }));
    }
}

export async function listSystemFonts() {
  if (systemFontsCache) return structuredClone(systemFontsCache);
  systemFontsPromise ||= loadSystemFonts();
  try {
    systemFontsCache = await systemFontsPromise;
    return structuredClone(systemFontsCache);
  } finally {
    systemFontsPromise = undefined;
  }
}
