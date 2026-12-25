import {
  normalizeOrbitConfig,
  normalizeCalibration,
  DEFAULT_CALIBRATION,
} from "./orbitConfig.js";
import { orbitPose, transformPoint } from "./orbitMotion.js";
import { GiftEventGate, giftIncrement } from "../shared/giftConsumption.js";
import { imagePermissionsFor } from '../vts/VtsImagePermissions.js';
const MAX_QUEUE = 128,
  MAX_COUNT = Number.MAX_SAFE_INTEGER;
// All item modules on the same socket must reserve a free VTS layer in order.
const itemLoadQueues = new WeakMap();
export function queueItemOperation(client,run){
  const job=(itemLoadQueues.get(client)??Promise.resolve()).then(run,run);
  itemLoadQueues.set(client,job.catch(()=>{}));
  return job;
}
export class VtsOrbitModule {
  constructor({
    client,
    prepareGift,
    prepareMarker,
    onChange = () => {},
    onSound = () => {},
    onImpact = () => {},
    now = Date.now,
    random = Math.random,
  } = {}) {
    Object.assign(this, {
      client,
      prepareGift,
      prepareMarker,
      onChange,
      onSound,
      onImpact,
      now,
      random,
    });
    this.config = normalizeOrbitConfig();
    this.active = [];
    this.queued = [];
    this.owned = new Set();
    this.markers = [];
    this.gate = new GiftEventGate();
    this.generation = 0;
    this.sequence = 0;
    this.error = "";
    this.permission = "unknown";
    this.status = "disabled";
    this.model = { id: "", name: "", calibrated: false };
    this.position = {};
    this.calibration = null;
    this.calibrating = false;
    this.connected = true;
    this.disposed = false;
    this.loadChain = Promise.resolve();
    this.lastPoll = 0;
    this.nextImpactAt = 0;
    this.imagePermissions=imagePermissionsFor(client);
    this.releaseImagePermissions=this.imagePermissions.subscribe(value=>{
      this.permission=value;
      if(!this.disposed)this._emit();
    });
  }
  _emit() {
    const s = this.getState();
    const key = JSON.stringify(s);
    if (key !== this.lastState) {
      this.lastState = key;
      this.onChange(s);
    }
  }
  _status() {
    this.status = this.disposed
      ? "stopped"
      : !this.connected || !this.client?.isAuthorized()
        ? "disconnected"
        : this.calibrating
          ? "calibrating"
          : !this.model.id
            ? "no-model"
            : !this.model.calibrated
              ? "needs-calibration"
              : this.config.enabled
                ? "ready"
                : "disabled";
  }
  getState() {
    const rows = (a) =>
      a.map((t) => ({
        id: t.id,
        giftId: t.giftId,
        giftName: t.giftName,
        count: t.count,
        loading: !!t.loading,
      }));
    return {
      enabled: this.config.enabled,
      status: this.status,
      error: this.error,
      permission: this.permission,
      connectionStatus:this.client?.lastStatus || (this.connected&&this.client?.isAuthorized()?'connected':'disconnected'),
      model: { ...this.model },
      calibration: this.calibration ? structuredClone(this.calibration) : null,
      calibrating: this.calibrating,
      active: rows(this.active),
      queued: rows(this.queued),
    };
  }
  setConfig(config) {
    const next = normalizeOrbitConfig(config);
    const reset =
      this.config.animationMode !== next.animationMode ||
      (this.config.enabled && !next.enabled);
    this.config = next;
    if (reset) void this.clear();
    else if(this.active.length>next.maxConcurrent){
      const overflow=this.active.splice(next.maxConcurrent);
      const waiting=overflow.map(t=>{
        t.cancelled=true;
        void this._unload([t.instanceID]);
        return {id:t.id,giftId:t.giftId,giftName:t.giftName,gift:t.gift,count:t.count,generation:this.generation,
          phase:t.phase,direction:t.direction,widthFactor:t.widthFactor,heightFactor:t.heightFactor,tilt:t.tilt};
      });
      this.queued=[...waiting,...this.queued];
      if(this.queued.length>MAX_QUEUE){this.queued.length=MAX_QUEUE;this.error='环绕队列已满，已保留最早等待的128种礼物';}
    }
    if (!this.calibrating) {
      this.calibration = this.config.calibrations[this.model.id] ?? null;
      this.model.calibrated = !!this.calibration;
    }
    this._status();
    this._emit();
    this._pump();
  }
  async _request(type, data = {}, timeoutMs = 4000) {
    return this.client.request(type, data, { timeoutMs });
  }
  _fail(error) {
    this.error = String(error?.message ?? error);
    this._emit();
  }
  async refreshModel() {
    if (this.disposed) return this.getState();
    const g = this.generation;
    try {
      const v = await this._request("CurrentModelRequest");
      let aspect=this.position.aspect??1;
      if(!this.lastStats||this.now()-this.lastStats>=2000){
        const stats=await this._request('StatisticsRequest');
        if(stats.windowWidth>0&&stats.windowHeight>0)aspect=stats.windowWidth/stats.windowHeight;
        this.lastStats=this.now();
      }
      if (this.disposed || g !== this.generation) return this.getState();
      const id = v.modelLoaded ? v.modelID : "";
      if (id !== this.model.id) {
        this.calibrating = false;
        this.model = {
          id,
          name: v.modelName ?? "",
          calibrated: !!this.config.calibrations[id],
        };
        this.calibration = this.config.calibrations[id] ?? null;
        this.error = "";
        await this.clear();
      }
      this.position = { ...v.modelPosition,aspect };
      this.lastPoll = this.now();
      this._status();
      this._emit();
      return this.getState();
    } catch (e) {
      this._fail(e);
      await this.clear();
      return this.getState();
    }
  }
  async authorizeImages() {
    try {
      await this.imagePermissions.authorize();
      return this.getState();
    } catch (e) {
      this._fail(e);
      throw e;
    }
  }
  async refreshImagePermission(){
    await this.imagePermissions.refresh();
    return this.getState();
  }
  onConnectionState(update = {}) {
    const ok =
      update.authorized ??
      update.authenticated ??
      update.connected ??
      this.client?.isAuthorized();
    this.connected = !!ok;
    this.imagePermissions.connectionChanged(!!ok);
    if(ok)void this.refreshImagePermission().catch(error=>{if(this.connected&&!this.disposed)this._fail(error);});
    if (!ok) {
      void this.clear();
      this.calibrating = false;
      this.permission = "unknown";
    }
    this._status();
    this._emit();
  }
  consume(message = {}) {
    if (
      !this.config.enabled ||
      !this.connected ||
      !this.client?.isAuthorized() ||
      !this.model.calibrated ||
      this.calibrating ||
      this.disposed
    )
      return false;
    if (message.type && message.type !== "gift") return false;
    // Orbit never infers a new gift from a cumulative count or a missing delta.
    const delta = Number(message.giftDeltaCount);
    if (!Number.isFinite(delta) || delta < 1) return false;
    if (this.config.triggerMode === "all") {
      if (
        Number(message.giftValue ?? message.diamondCount ?? 0) <
        this.config.minimumValue
      )
        return false;
    } else if (
      !this.config.rules.some(
        (r) =>
          r.enabled &&
          (r.giftId
            ? String(message.giftId) === r.giftId
            : String(message.giftName) === r.giftName),
      )
    )
      return false;
    if (!this.gate.accept(message)) return false;
    return this._enqueue(message, giftIncrement(message));
  }
  _enqueue(gift, count) {
    const giftId = String(gift.giftId ?? gift.giftName ?? "unknown");
    if (this.config.animationMode === "persistent") {
      const old = [...this.active, ...this.queued].find(
        (t) => t.giftId === giftId,
      );
      if (old) {
        old.count = Math.min(MAX_COUNT, old.count + count);
        if (old.instanceID) void this._updateBadge(old);
        this._emit();
        return true;
      }
    }
    if (this.queued.length >= MAX_QUEUE) {
      this.error = "Orbit queue full (128); new gift skipped.";
      this._emit();
      return false;
    }
    const t = {
      id: `orbit-${++this.sequence}`,
      giftId,
      giftName: String(gift.giftName ?? giftId),
      gift: { ...gift },
      count: Math.min(MAX_COUNT, count),
      generation: this.generation,
      phase: this.random() * Math.PI * 2,
      direction: this.random() < 0.5 ? -1 : 1,
      widthFactor: 0.85 + this.random() * 0.3,
      heightFactor: 0.85 + this.random() * 0.3,
      tilt: (this.random() - 0.5) * 0.4,
    };
    this.queued.push(t);
    this._emit();
    this._pump();
    return true;
  }
  _valid(t) {
    return !this.disposed && !t.cancelled && t.generation === this.generation;
  }
  _pump() {
    if (this.disposed || !this.connected || !this.client?.isAuthorized())
      return;
    while (
      this.active.length < this.config.maxConcurrent &&
      this.queued.length
    ) {
      const t = this.queued.shift();
      t.loading = true;
      this.active.push(t);
      void this._start(t);
    }
    this._emit();
  }
  _pose(t, time = this.now()) {
    const c = this.calibration;
    let p = orbitPose(
      t,
      Math.max(0, time - t.started),
      this.config.orbitDurationMs,
      c,
      this.config.itemSize,
    );
    if (
      this.config.animationMode === "impact" &&
      time >= t.started + this.config.orbitDurationMs
    ) {
      const age = time - (t.started + this.config.orbitDurationMs);
      if (age < 280) {
        const f = age / 280;
        p.x = p.x + (c.headX - p.x) * f;
        p.y = p.y + (c.headY + 0.35 - p.y) * f;
      } else if (age < 460) {
        p.x = c.headX;
        p.y = c.headY + 0.35 * (1 - ((age - 280) / 180) ** 2);
      } else {p.x=c.headX;p.y=c.headY;}
      p.front = 1;
    }
    const world = transformPoint(p, c.reference, this.position);
    return {
      ...p,
      x: world.x,
      y: world.y,
      size: Math.max(0.001, Math.min(1, p.size * world.scale)),
    };
  }
  async _load(image, pose, valid) {
    const run = async () => {
      if (!valid()) return null;
      const list = await this._request("ItemListRequest", {
        includeAvailableSpots: true,
        includeItemInstancesInScene: false,
        includeAvailableItemFiles: false,
      });
      if (!valid()) return null;
      const spots = list.availableSpots;
      if (!Array.isArray(spots) || !spots.length)
        throw new Error("No free VTS item slot.");
      const order = spots.find((n) => n > 0) ?? spots[0];
      const v = await this._request("ItemLoadRequest", {
        fileName: image.fileName,
        customDataBase64: image.base64,
        customDataAskUserFirst: false,
        unloadWhenPluginDisconnects: true,
        positionX: pose.x,
        positionY: pose.y,
        size: pose.size,
        rotation: pose.rotation ?? 0,
        fadeTime: 0.12,
        order,
        failIfOrderTaken: true,
        smoothing: 0,
        censored: false,
        flipped: false,
        locked: true,
      });
      const id = v.instanceID ?? v.itemInstanceID;
      if (!id) throw new Error("VTS returned no item instance ID.");
      this.owned.add(id);
      if (!valid()) {
        await this._unload([id]);
        return null;
      }
      return id;
    };
    const job = queueItemOperation(this.client, run);
    this.loadChain = job.catch(() => {});

    return job;
  }
  async _start(t) {
    try {
      await this.refreshModel();
      if(!this._valid(t)||!this.calibration)return;
      const count = t.count;
      const image = await this.prepareGift(t.gift, count);
      if (!this._valid(t)) return;
      t.started = this.now();
      const id = await this._load(image, this._pose(t), () => this._valid(t));
      if (!id) return;
      if (!this._valid(t)) {
        await this._unload([id]);
        return;
      }
      t.instanceID = id;
      t.loading = false;
      t.renderedCount = count;
      await this._sort(t, this._pose(t).front);
      if (!this._valid(t)) return;
      this.onSound("flight");
      this._emit();
      if (t.count !== count) void this._updateBadge(t);
      this._schedule();
    } catch (e) {
      if (this._valid(t)) {
        this._fail(e);
        await this.clear();
      }
    }
  }
  async _sort(t, front) {
    if (t.front === front || !t.instanceID) return;
    try { if(this.legacyItemSort)throw Error("Unknown messageType: ItemSortRequest"); await this._request("ItemSortRequest", {
      itemInstanceID: t.instanceID,
      frontOn: true,
      backOn: false,
      setSplitPoint: "Unchanged",
      setFrontOrder: "UseSpecialID",
      setBackOrder: "Unchanged",
      withinModelOrderFront: front ? "FullyInFront" : "FullyInBack",
    });
    } catch(error) {
      if(!/Unknown messageType.*ItemSortRequest/i.test(error.message))throw error;
      this.legacyItemSort=true;
      const move=async()=>{
        if(!this.owned.has(t.instanceID))return;
        const list=await this._request('ItemListRequest',{includeAvailableSpots:true,includeItemInstancesInScene:true,includeAvailableItemFiles:false});
        const current=list.itemInstancesInScene?.find(item=>item.instanceID===t.instanceID)?.order;
        const order=current!==undefined&&(front?current>0:current<0)?current:list.availableSpots?.find(value=>front?value>0:value<0);
        if(order===undefined)throw Error('VTS 模型'+(front?'前方':'后方')+'没有空闲图层，请清理部分挂件');
        const result=await this._request('ItemMoveRequest',{itemsToMove:[{itemInstanceID:t.instanceID,order,positionX:-1000,positionY:-1000,size:-1000,rotation:-1000,timeInSeconds:0,userCanStop:false}]});
        if(result.movedItems?.some(item=>item.success===false))throw Error('VTS 前后图层切换失败，请关闭 VTS 挂件设置窗口后重试');
      };
      await queueItemOperation(this.client, move);
    }
    t.front = front;
  }
  async _updateBadge(t) {
    if (t.updating || !this._valid(t)) return;
    t.updating = true;
    try {
      while (this._valid(t) && t.count !== t.renderedCount) {
        const count = t.count,
          image = await this.prepareGift(t.gift, count);
        if (!this._valid(t)) break;
        const id = await this._load(image, this._pose(t), () => this._valid(t));
        if (!id) break;
        if (!this._valid(t)) {
          await this._unload([id]);
          break;
        }
        const old = t.instanceID;
        t.instanceID = id;
        t.front = undefined;
        try {
          await this._sort(t, this._pose(t).front);
        } finally {
          // The prior texture must also leave if sorting fails or this task is cleared.
          await this._unload([old]);
        }
        t.renderedCount = count;
      }
    } catch (e) {
      if (this._valid(t)) {
        this._fail(e);
        await this.clear();
      }
    } finally {
      t.updating = false;
    }
  }
  async _unload(ids) {
    ids = ids.filter((id) => this.owned.has(id));
    if (!ids.length) return;
    // VTS removes these items when their owning socket disconnects.
    if(!this.client?.isAuthorized()&&this.client?.socket?.readyState!==1){for(const id of ids)this.owned.delete(id);return;}
    try {
      await this._request("ItemUnloadRequest", {
        unloadAllInScene: false,
        unloadAllLoadedByThisPlugin: false,
        allowUnloadingItemsLoadedByUserOrOtherPlugins: false,
        instanceIDs: ids,
      });
      for (const id of ids) this.owned.delete(id);
    } catch (e) {
      this._fail(e);
    }
  }
  _schedule() {
    if (
      this.timer ||
      this.disposed ||
      (!this.active.some((t) => t.instanceID) &&
        !this.calibrating)
    )
      return;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this._tick();
    }, 33);
    this.timer.unref?.();
  }
  async _tick() {
    const g = this.generation;
    try {
      if (this.now() - this.lastPoll >= 500) {
        await this.refreshModel();
        if (g !== this.generation) return;
      }
      const time = this.now(),
        moves = [];
      for (const t of [...this.active]) {
        if (!t.instanceID || !this._valid(t)) continue;
        const p = this._pose(t, time);
        await this._sort(t, p.front);
        if (g !== this.generation) return;
        if (!this._valid(t)) continue;
        if (this.config.animationMode === "impact") {
          const age = time - t.started - this.config.orbitDurationMs;
          if (age >= 460 && !t.impacted) {
            if (time < this.nextImpactAt) {
              t.started += this.nextImpactAt - time;
              continue;
            }
            t.impacted = true;
            this.nextImpactAt = time + 250;
            this.onImpact({
              weight: Math.min(
                this.config.impactMaxStrength,
                this.config.impactStrength * Math.sqrt(t.count),
              ),
              direction: t.direction,
              angle: 40 + Math.abs(t.tilt) * 20,
            });
            this.onSound("impact");
            // Hide before unloading: VTS may apply its own unload fade. A
            // translucent item must not remain resting on the model's head.
            await this._request('ItemAnimationControlRequest',{
              itemInstanceID:t.instanceID,opacity:0,brightness:-1,framerate:-1,frame:-1
            });
            await this.clear(t.id);
            continue;
          }
        }
        moves.push({
          itemInstanceID: t.instanceID,
          positionX: p.x,
          positionY: p.y,
          size: p.size,
          rotation: p.rotation,
          order: -1000,
          timeInSeconds: 0.04,
          fadeMode: "linear",
          userCanStop: false,
        });
      }
      if (this.calibrating)
        for (const m of this.markers) {
          const p = this._markerPose(m.kind, m.index);
          moves.push({
            itemInstanceID: m.id,
            positionX: p.x,
            positionY: p.y,
            size: p.size,
            rotation: p.rotation,
            order: -1000,
            timeInSeconds: 0.04,
            fadeMode: "linear",
            userCanStop: false,
          });
        }
      if (g !== this.generation) return;
      for (let i = 0; i < moves.length; i += 64) {
        const result = await this._request("ItemMoveRequest", {
          itemsToMove: moves.slice(i, i + 64),
        });
        const failed = result.movedItems?.find(
          (item) => item.success === false,
        );
        if (failed)
          throw new Error("VTS item movement failed: " + failed.errorID);
      }
    } catch (e) {
      if (g === this.generation) {
        this._fail(e);
        await this.clear();
      }
    } finally {
      this._schedule();
    }
  }
  async clear(id) {
    if (id) {
      const t = [...this.active, ...this.queued].find((t) => t.id === id);
      if (!t) return;
      t.cancelled = true;
      this.active = this.active.filter((x) => x !== t);
      this.queued = this.queued.filter((x) => x !== t);
      await this._unload([t.instanceID]);
      this._pump();
    } else {
      ++this.generation;
      clearTimeout(this.timer);
      this.timer = null;
      for (const t of this.active) t.cancelled = true;
      this.active = [];
      this.queued = [];
        this.markers = [];
      this.calibrating = false;
      await this._unload([...this.owned]);
    }
    this._status();
    this._emit();
  }
  async beginCalibration() {
    await this.clear();
    await this.refreshModel();
    if (!this.model.id) throw new Error("Load a VTS model first.");
    if (this.disposed) return this.getState();
    // Stored geometry belongs to its saved model reference. Replacing only the
    // reference would move the markers away from their model-relative locations.
    this.calibration = normalizeCalibration(
      this.config.calibrations[this.model.id] ?? {
        ...DEFAULT_CALIBRATION,
        reference: this.position,
      },
    );
    this.calibrating = true;
    this._status();
    this._emit();
    const g = this.generation;
    const valid = () =>
      g === this.generation && this.calibrating && !this.disposed;
    try {
      for (const kind of ["head", "orbit"]) {
        const image = await this.prepareMarker(kind);
        if (!valid()) return this.getState();
        const n = kind === "orbit" ? 8 : 1;
        for (let index = 0; index < n; index++) {
          if (!valid()) return this.getState();
          const p = this._markerPose(kind, index);
          const id = await this._load(image, p, valid);
          if (id) {
            if (!valid()) {
              await this._unload([id]);
              return this.getState();
            }
            this.markers.push({ id, kind, index });
          }
        }
      }
      this._schedule();
      return this.getState();
    } catch (e) {
      if (!valid()) return this.getState();
      this._fail(e);
      await this.cancelCalibration();
      throw e;
    }
  }
  _markerPose(kind, index = 0) {
    const c = this.calibration;
    const theta = (index * Math.PI) / 4;
    const p =
      kind === "head"
        ? { x: c.headX, y: c.headY }
        : {
            x: c.centerX + (Math.cos(theta) * c.width) / 2,
            y: c.centerY + (Math.sin(theta) * c.height) / 2,
          };
    const world = transformPoint(p, c.reference, this.position);
    return {
      x: world.x,
      y: world.y,
      size: kind === "head" ? 0.09 : 0.035,
      rotation: 0,
    };
  }
  async previewCalibration(patch = {}) {
    if (!this.calibrating) throw new Error("Begin calibration first.");
    this.calibration = normalizeCalibration({
      ...this.calibration,
      ...patch,
      reference: this.calibration.reference,
    });
    await this._request("ItemMoveRequest", {
      itemsToMove: this.markers.map((m) => {
        const p = this._markerPose(m.kind, m.index);
        return {
          itemInstanceID: m.id,
          positionX: p.x,
          positionY: p.y,
          size: p.size,
          rotation: p.rotation,
          order: -1000,
          timeInSeconds: 0.08,
          fadeMode: "linear",
          userCanStop: false,
        };
      }),
    });
    this._emit();
    return this.getState();
  }
  async saveCalibration() {
    if (!this.calibrating) throw new Error("Begin calibration first.");
    const modelID = this.model.id,
      calibration = structuredClone(this.calibration);
    this.config.calibrations[modelID] = calibration;
    await this.clear();
    this.calibration = calibration;
    this.model.calibrated = true;
    this._status();
    this._emit();
    return { modelID, calibration };
  }
  async cancelCalibration() {
    await this.clear();
    this.calibration = this.config.calibrations[this.model.id] ?? null;
    this.model.calibrated = !!this.calibration;
    this._status();
    this._emit();
    return this.getState();
  }
  async test(count = 1) {
    if (this.disposed || !this.connected || !this.client?.isAuthorized())
      throw new Error("Connect and authorize VTS first.");
    await this.refreshModel();
    if (!this.calibration)
      throw new Error("Calibrate the current model first.");
    return this._enqueue(
      { giftId: "__orbit_test__", giftName: "环绕测试" },
      Math.max(1, Math.min(MAX_COUNT, Math.floor(Number(count) || 1))),
    );
  }
  async stop() {
    this.disposed = true;
    this.releaseImagePermissions?.();
    await this.clear();
    this._status();
    this._emit();
  }
}
export default VtsOrbitModule;
