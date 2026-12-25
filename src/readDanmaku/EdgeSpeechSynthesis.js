import { randomUUID } from "node:crypto";
import WebSocket from "ws";
import { generateEdgeGec } from "./edgeGec.js";

// Public Edge protocol key, not an account credential. Use the current upstream
// Read Aloud endpoint together with its v2 signature (both are required).
const PUBLIC_EDGE_KEY = process.env.GUGU_SPEECH_KEY || "";
const ENDPOINT = "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";

// ponytail: one module-wide slot; preparation still runs ahead of playback.
// Coordinate all callers/chunks here instead of changing the service queue.
const waiting = [];
let busy = false, nextStartAt = 0, throttledCount = 0;

function acquire(signal) {
  return new Promise((resolve, reject) => {
    const cancel = () => {
      const index = waiting.indexOf(start);
      if (index !== -1) waiting.splice(index, 1);
      signal.removeEventListener("abort", cancel);
      reject(signal.reason);
    };
    const start = () => {
      signal.removeEventListener("abort", cancel);
      busy = true;
      resolve(() => { busy = false; waiting.shift()?.(); });
    };
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) cancel();
    else if (busy) waiting.push(start);
    else start();
  });
}

function wait(milliseconds, signal) {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      if (signal.aborted) reject(signal.reason);
      else resolve();
    };
    // A long Retry-After must not overflow Node's timer into a 1ms retry.
    const timer = setTimeout(done, Math.min(milliseconds, 2147483647));
    signal.addEventListener("abort", done, { once: true });
    if (signal.aborted) done();
  });
}

async function requestChunk(ssml, signal) {
  if(!PUBLIC_EDGE_KEY)throw Error("未配置朗读服务");
  const release = await acquire(signal);
  try {
    for (let attempt = 0; ; attempt += 1) {
      while (nextStartAt > Date.now()) await wait(nextStartAt - Date.now(), signal);
      signal.throwIfAborted();
      const gec = generateEdgeGec(PUBLIC_EDGE_KEY);
      signal.throwIfAborted();
      const url = new URL(ENDPOINT);
      url.search = new URLSearchParams({ TrustedClientToken: PUBLIC_EDGE_KEY, "Sec-MS-GEC": gec, "Sec-MS-GEC-Version": "2-143.0.3650.75", ConnectionId: randomUUID().replaceAll("-", "") }).toString();
      nextStartAt = Date.now() + 300;
      try {
        const audio = await synthesizeChunk(url, ssml, signal);
        throttledCount = 0;
        return audio;
      } catch (error) {
        if (error.statusCode !== 429) throw error;
        const header = String(error.retryAfter || "").trim();
        const retryAfterMs = /^\d+$/.test(header)
          ? Math.min(Number(header) * 1000, Number.MAX_SAFE_INTEGER - Date.now())
          : Date.parse(header) - Date.now();
        const backoff = Math.min(30000, 1000 * 2 ** Math.min(throttledCount++, 5));
        nextStartAt = Math.max(nextStartAt, Date.now() + Math.max(backoff, Number.isFinite(retryAfterMs) ? retryAfterMs : 0));
        // Keep shared pressure even after retry exhaustion or cancellation.
        if (attempt >= 2) throw error;
      }
    }
  } finally { release(); }
}

export async function synthesizeEdgeSpeech(text, { voice = "zh-CN-XiaoxiaoNeural", rate = 0, signal } = {}) {
  const boundedSignal = AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(30000)]);
  boundedSignal.throwIfAborted();
  const speed = `${Number(rate) >= 0 ? "+" : ""}${Number(rate) || 0}%`;
  if (!/^[+-]\d+%$/.test(speed)) throw new Error(`Invalid rate '${speed}'.`);
  const voiceName = String(voice).replace(/^([a-z]{2,3}-[A-Za-z0-9-]+)-([A-Za-z0-9]+Neural)$/, "Microsoft Server Speech Text to Speech Voice ($1, $2)");
  const audio = [];
  for (const chunk of escapedChunks(text)) {
    const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${escapeXml(voiceName)}'><prosody pitch='+0Hz' rate='${speed}' volume='+0%'>${chunk}</prosody></voice></speak>`;
    audio.push(await requestChunk(ssml, boundedSignal));
  }
  if (!audio.length) throw new Error("Edge 语音合成未返回音频");
  return Buffer.concat(audio);
}

function synthesizeChunk(url, ssml, signal) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url, { handshakeTimeout: 10000, headers: {
      Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0"
    } });
    const chunks = [];
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener("abort", cancel);
      // Do not wait for a graceful close handshake after turn.end. Also aborts
      // the underlying HTTP request if cancellation happens before open.
      socket.terminate();
      if (error) reject(error);
      else resolve(Buffer.concat(chunks));
    };
    const cancel = () => finish(signal.reason);
    const failed = error => finish(new Error(`Edge 语音连接失败：${error.message}`));
    const opened = () => {
      if (signal.aborted) { cancel(); return; }
      const timestamp = new Date().toUTCString();
      socket.send(`X-Timestamp:${timestamp}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n${JSON.stringify({ context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: "false", wordBoundaryEnabled: "false" }, outputFormat: "audio-24khz-48kbitrate-mono-mp3" } } } })}`, failedSend);
      socket.send(`X-RequestId:${randomUUID().replaceAll("-", "")}\r\nX-Timestamp:${timestamp}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n${ssml}`, failedSend);
    };
    const failedSend = error => { if (error) failed(error); };
    const message = (data, binary) => {
      if (settled) return;
      try {
        if (!binary) {
          const headers = data.toString().split("\r\n\r\n", 1)[0];
          if (/^Path:turn\.end\r?$/m.test(headers)) {
            finish(chunks.length ? undefined : new Error("Edge 语音合成未返回音频"));
          }
          return;
        }
        if (data.length < 2) throw new Error("Edge 语音音频帧缺少头部长度");
        const length = data.readUInt16BE(0);
        if (length + 2 > data.length) throw new Error("Edge 语音音频帧头部不完整");
        const headers = data.subarray(2, length + 2).toString();
        const payload = data.subarray(length + 2);
        if (!/^Path:audio\r?$/m.test(headers)) throw new Error("Edge 语音返回了非音频帧");
        // Edge may send an empty end-of-audio frame without Content-Type.
        if (!payload.length) return;
        if (!/^Content-Type:audio\/mpeg\r?$/m.test(headers)) throw new Error("Edge 语音返回了非 MP3 音频");
        chunks.push(payload);
      } catch (error) { finish(error); }
    };
    const rejected = (_request, response) => {
      const error = new Error(`Edge 语音握手失败：HTTP ${response.statusCode}`);
      error.statusCode = response.statusCode;
      error.retryAfter = response.headers["retry-after"];
      finish(error);
    };
    const closed = () => {
      finish(new Error("Edge 语音连接在合成完成前关闭"));
      socket.removeListener("open", opened);
      socket.removeListener("message", message);
      socket.removeListener("unexpected-response", rejected);
      socket.removeListener("error", failed);
      socket.removeListener("close", closed);
    };
    socket.on("open", opened);
    socket.on("message", message);
    socket.on("unexpected-response", rejected);
    // Keep the error listener until close: terminate() during CONNECTING emits
    // an asynchronous error, which must not become an uncaught exception.
    socket.on("error", failed);
    socket.on("close", closed);
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) cancel();
  });
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]);
}

function* escapedChunks(text) {
  let chunk = "", bytes = 0;
  for (const character of String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")) {
    const escaped = escapeXml(character);
    const size = Buffer.byteLength(escaped);
    if (bytes + size > 4096) { yield chunk; chunk = ""; bytes = 0; }
    chunk += escaped;
    bytes += size;
  }
  if (chunk.trim()) yield chunk;
}
