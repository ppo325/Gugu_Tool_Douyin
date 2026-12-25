import { EventEmitter } from "node:events";
import { readFileSync, mkdirSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { normalizeGiftEntry } from "./douyinGiftCatalog.js";

const giftNames = new Intl.Collator('zh-CN');

function entryMap(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error("礼物列表为空或格式错误");
  return new Map(entries.map(entry => { const clean = normalizeGiftEntry(entry); return [clean.id, clean]; }));
}

function sourceErrorMessage(error) {
  const message = typeof error?.message === "string" ? error.message : "";
  if (message === "礼物同步超时，请重试") return message;
  if (message === "礼物库保存失败，已保留上次成功的礼物库") return message;
  if (message === "礼物详情未完整返回，请重新同步，已保留上次成功的礼物库") return message;
  const http = /HTTP\s*(\d{3})\b/u.exec(message)?.[1];
  if (http) return `礼物同步失败（HTTP ${http}），请检查登录态或访问权限，已保留上次成功的礼物库`;
  const api = /抖音礼物 API 错误（(-?\d+|未知)）/u.exec(message)?.[1];
  if (api) return `抖音礼物 API 错误（${api}），请检查登录态或完成验证`;
  const known = ["礼物列表为空或格式错误", "礼物条目格式错误", "礼物 ID 或名称无效", "礼物价格无效", "礼物同步时间无效",
    "抖音礼物来源响应过大", "抖音礼物来源响应为空", "抖音礼物响应不是有效 JSON，可能需要登录或完成验证",
    "无法解析直播间内部房间号，可能需要登录或完成验证", "抖音礼物列表为空或格式错误", "直播间房间号无效", "礼物同步仅允许本地采集代理"];
  return known.includes(message) ? message : "礼物同步失败，已保留上次成功的礼物库";
}

export class GiftCatalog extends EventEmitter {
  constructor({ directory, fetchGifts, now = Date.now, timeoutMs = 20000 }) {
    super();
    this.directory = directory;
    this.path = join(directory, "gift-catalog.json");
    this.fetchGifts = fetchGifts;
    this.now = now;
    this.timeoutMs = timeoutMs;
    this.entries = new Map();
    this.rooms = Object.create(null);
    this.currentRoom = "";
    this.error = "";
    this.operation = null;
    this.disposed = false;
    try {
      const data = JSON.parse(readFileSync(this.path, "utf8"));
      const entries = data.entries?.length === 0 ? new Map() : entryMap(data.entries);
      if (!data.rooms || typeof data.rooms !== "object" || Array.isArray(data.rooms)) throw new Error("invalid rooms");
      const rooms = Object.create(null);
      for (const [room, info] of Object.entries(data.rooms)) {
        if (!info || !Number.isFinite(info.updatedAt) || info.updatedAt < 0 || !Array.isArray(info.ids) || info.ids.some(id => typeof id !== "string" || !entries.has(id))) throw new Error("invalid room cache");
        rooms[room] = { updatedAt: info.updatedAt, ids: [...new Set(info.ids)] };
      }
      this.entries = entries;
      this.rooms = rooms;
    } catch (error) {
      if (error.code !== "ENOENT") this.error = "礼物库缓存损坏或无法读取，原文件已保留，请重新同步";
    }
  }

  getState(roomId = this.currentRoom) {
    const info = this.rooms[roomId];
    if (this.sortedSnapshot?.source !== this.entries || this.sortedSnapshot?.room !== info) {
      const ids = info ? new Set(info.ids) : null;
      const entries = [...this.entries.values()].map(entry => ({ ...entry, available: ids ? ids.has(entry.id) : null }));
      entries.sort((a, b) => Number(b.available === true) - Number(a.available === true) || giftNames.compare(a.name, b.name) || a.id.length - b.id.length || a.id.localeCompare(b.id));
      // Keep one room's ordering; callers still receive independent mutable snapshots.
      this.sortedSnapshot = { source: this.entries, room: info, entries };
    }
    const entries = this.sortedSnapshot.entries.map(entry => ({ ...entry }));
    return { entries, roomId, updatedAt: info?.updatedAt ?? 0, syncing: Boolean(this.operation && this.operation.room === roomId), error: this.error, count: entries.length };
  }

  setRoom(roomId) {
    if (this.disposed) return;
    const room = typeof roomId === "string" ? roomId.trim() : "";
    if (room === this.currentRoom) return;
    this.cancel();
    this.currentRoom = room;
    this.error = "";
    this.emit("change", this.getState());
  }

  sync(roomId = this.currentRoom) {
    if (this.disposed) return Promise.resolve(this.getState());
    this.setRoom(roomId);
    if (this.operation) return this.operation.promise;
    if (!this.currentRoom) {
      this.error = "请先连接直播间再同步礼物";
      this.emit("change", this.getState());
      return Promise.resolve(this.getState());
    }
    const controller = new AbortController();
    const operation = { room: this.currentRoom, controller };
    this.operation = operation;
    this.error = "";
    const cancelled = new Promise((_, reject) => {
      controller.signal.addEventListener("abort", () => reject(controller.signal.reason), { once: true });
    });
    const timer = setTimeout(() => controller.abort(new Error("礼物同步超时，请重试")), this.timeoutMs);
    operation.promise = Promise.race([
      Promise.resolve().then(() => {
        controller.signal.throwIfAborted();
        return this.fetchGifts(operation.room, { signal: controller.signal });
      }), cancelled
    ]).then(result => {
      if (this.disposed || this.operation !== operation) return;
      const incoming = entryMap(result);
      const entries = new Map([...this.entries, ...incoming]);
      const updatedAt = this.now();
      if (!Number.isFinite(updatedAt) || updatedAt < 0) throw new Error("礼物同步时间无效");
      const rooms = Object.assign(Object.create(null), this.rooms, { [operation.room]: { updatedAt, ids: [...incoming.keys()] } });
      const tempPath = `${this.path}.${randomUUID()}.tmp`;
      try {
        mkdirSync(this.directory, { recursive: true });
        writeFileSync(tempPath, JSON.stringify({ entries: [...entries.values()], rooms }), { flag: "wx" });
        renameSync(tempPath, this.path);
      } catch {
        throw new Error("礼物库保存失败，已保留上次成功的礼物库");
      } finally { rmSync(tempPath, { force: true }); }
      this.entries = entries;
      this.rooms = rooms;
    }).catch(error => {
      if (this.disposed || this.operation !== operation) return;
      // Do not surface arbitrary source messages, which may include headers or response bodies.
      this.error = sourceErrorMessage(error);
    }).finally(() => {
      clearTimeout(timer);
      if (this.operation === operation) {
        this.operation = null;
        if (!this.disposed) this.emit("change", this.getState());
      }
    }).then(() => this.getState());
    this.emit("change", this.getState());
    return operation.promise;
  }

  cancel() {
    const operation = this.operation;
    this.operation = null;
    operation?.controller.abort(new Error("礼物同步已取消"));
  }

  dispose() {
    this.disposed = true;
    this.cancel();
    this.removeAllListeners();
  }
}
