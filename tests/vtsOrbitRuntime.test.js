import test from "node:test";
import assert from "node:assert/strict";
import { VtsOrbitModule } from "../src/vtsOrbit/VtsOrbitModule.js";
import {
  orbitPose,
  transformPoint,
  modelScaleRatio,
} from "../src/vtsOrbit/orbitMotion.js";
const settle = () => new Promise((r) => setTimeout(r, 20));
const calibration = {
  headX: 0,
  headY: 0.5,
  centerX: 0,
  centerY: 0,
  width: 0.7,
  height: 0.3,
  reference: { positionX: 0, positionY: 0, rotation: 0, size: 0,aspect:1 },
};
function setup(options = {}) {
  let seq = 0;
  const scene = new Set(["user-item"]);
  const calls = [];
  let model = {
    modelLoaded: true,
    modelID: "a",
    modelName: "A",
    modelPosition: { positionX: 0, positionY: 0, rotation: 0, size: 0 },
  };
  const client = {
    isAuthorized: () => true,
    async request(type, data) {
      calls.push({ type, data });
      if (type === "CurrentModelRequest") return structuredClone(model);
      if (type === "ItemListRequest")
        return { availableSpots: Array.from({ length: 30 }, (_, i) => i + 1) };
      if (type === "ItemLoadRequest") {
        const instanceID = `own-${++seq}`;
        scene.add(instanceID);
        return { instanceID };
      }
      if (type === "ItemUnloadRequest") {
        for (const id of data.instanceIDs) scene.delete(id);
        return {};
      }
      if (type === "PermissionRequest")
        return {
          permissions: [{ name: "LoadCustomImagesAsItems", granted: true }],
        };
      return {};
    },
  };
  const m = new VtsOrbitModule({
    client,
    prepareGift: async () => ({ fileName: "gift.png", base64: "png" }),
    prepareMarker: async () => ({ fileName: "marker.png", base64: "png" }),
    prepareEffect: async () => ({ fileName: "fx.png", base64: "png" }),
    ...options,
  });
  m.setConfig({
    enabled: true,
    animationMode: "persistent",
    maxConcurrent: 1,
    calibrations: { a: calibration },
  });
  return {
    m,
    scene,
    calls,
    setModel: (v) => {
      model = v;
    },
  };
}
const gift = (id, giftId = "g", count = 1) => ({
  type: "gift",
  id,
  giftId,
  giftName: giftId,
  giftDeltaCount: count,
  giftCount: 99,
  giftValue: 5,
});
test("actual deltas dedupe and same gift merges across senders in active and FIFO queue", async () => {
  const { m, scene } = setup();
  await m.refreshModel();
  m.consume(gift("1", "g", 2));
  m.consume(gift("1", "g", 2));
  m.consume({ ...gift("2", "g", 3), userId: "other" });
  m.consume(gift("3", "h"));
  m.consume(gift("4", "i"));
  m.consume(gift("5", "h", 4));
  await settle();
  assert.equal(m.getState().active[0].count, 5);
  assert.deepEqual(
    m.getState().queued.map((x) => [x.giftId, x.count]),
    [
      ["h", 5],
      ["i", 1],
    ],
  );
  await m.clear(m.getState().active[0].id);
  await settle();
  assert.equal(m.getState().active[0].giftId, "h");
  await m.clear();
  assert.deepEqual([...scene], ["user-item"]);
  assert.equal(m.getState().queued.length, 0);
  await m.stop();
});
test("clear during async prepare prevents a late item and permits a fresh task", async () => {
  let done;
  const { m, scene } = setup({
    prepareGift: () =>
      new Promise((r) => {
        done = r;
      }),
  });
  await m.refreshModel();
  m.consume(gift("1"));
  await settle();
  await m.clear();
  done({ fileName: "x.png", base64: "x" });
  await settle();
  assert.deepEqual([...scene], ["user-item"]);
  assert.equal(m.getState().active.length, 0);
  await m.stop();
});
test("mode switch disconnect and model switch clear owned items and require calibration", async () => {
  const { m, scene, setModel } = setup();
  await m.refreshModel();
  m.consume(gift("1"));
  await settle();
  m.setConfig({ ...m.config, animationMode: "impact" });
  await settle();
  assert.deepEqual([...scene], ["user-item"]);
  m.consume(gift("2"));
  await settle();
  m.onConnectionState({ authorized: false });
  await settle();
  assert.equal(m.getState().active.length, 0);
  setModel({
    modelLoaded: true,
    modelID: "b",
    modelName: "B",
    modelPosition: { size: 0 },
  });
  await m.refreshModel();
  assert.equal(m.getState().model.calibrated, false);
  assert.equal(m.consume(gift("3")), false);
  await m.stop();
});
test("smooth finite motion and affine VTS model scale at extracted default limits", () => {
  const task = {
    phase: 0.3,
    direction: 1,
    widthFactor: 1,
    heightFactor: 1,
    tilt: 0.1,
  };
  let old;
  for (let t = 0; t < 4000; t += 10) {
    const p = orbitPose(task, t, 4000, calibration, 0.18);
    assert.ok(Object.values(p).every(Number.isFinite));
    if (old) assert.ok(Math.hypot(p.x - old.x, p.y - old.y) < 0.05);
    old = p;
  }
  assert.deepEqual(
    transformPoint({ x: 0.2, y: 0.1 }, calibration.reference, {
      positionX: 1,
      positionY: 2,
      rotation: 0,
      size: 0,
    }),
    { x: 1.2, y: 2.1, scale: 1 },
  );
  assert.equal(modelScaleRatio(-100, 100), 150);
  assert.ok(Math.abs(modelScaleRatio(0, 100) - 7.5 / 3.775) < 1e-12);
  const rotated = transformPoint(
    { x: 0.1, y: 0 },
    { size: -100, positionX: 0, positionY: 0, rotation: 0 },
    { size: 100, positionX: 1, positionY: 2, rotation: 90 },
  );
  assert.ok(Math.abs(rotated.x - 1) < 1e-12);
  assert.ok(Math.abs(rotated.y + 13) < 1e-12);
});
test("queue is finite and idle module has no frame traffic", async () => {
  const { m, calls } = setup();
  await m.refreshModel();
  for (let i = 0; i < 400; i++) m.consume(gift(`${i}`, `g${i}`));
  assert.ok(m.getState().queued.length <= 128);
  await m.clear();
  const n = calls.length;
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(calls.length, n);
  await m.stop();
});

test("a completed load after clear is immediately unloaded, preserving foreign items", async () => {
  let finish;
  const { m, scene } = setup();
  const original = m.client.request.bind(m.client);
  m.client.request = async (type, data) => {
    if (type === "ItemLoadRequest") {
      await new Promise((r) => {
        finish = r;
      });
    }
    return original(type, data);
  };
  await m.refreshModel();
  m.consume(gift("late"));
  await settle();
  assert.equal(typeof finish, "function");
  await m.clear();
  finish();
  await settle();
  assert.deepEqual([...scene], ["user-item"]);
  await m.stop();
});
test("calibration works disabled, preview follows settings, save cleans markers and test playback remains available", async () => {
  const { m, scene } = setup();
  m.setConfig({ ...m.config, enabled: false });
  await m.refreshModel();
  await m.beginCalibration();
  assert.equal(m.getState().calibrating, true);
  assert.ok(scene.size > 1);
  await m.previewCalibration({
    headX: 0.25,
    headY: 0.6,
    width: 0.9,
    height: 0.4,
  });
  const saved = await m.saveCalibration();
  assert.equal(saved.modelID, "a");
  assert.equal(saved.calibration.headX, 0.25);
  assert.deepEqual([...scene], ["user-item"]);
  await m.test(3);
  await settle();
  assert.equal(m.getState().active[0].count, 3);
  await m.stop();
  assert.deepEqual([...scene], ["user-item"]);
});
test("model switch while preparing calibration cannot recreate old markers", async () => {
  let finish;
  const { m, scene, setModel } = setup({
    prepareMarker: () =>
      new Promise((r) => {
        finish = r;
      }),
  });
  await m.refreshModel();
  const pending = m.beginCalibration();
  await settle();
  setModel({
    modelLoaded: true,
    modelID: "b",
    modelName: "B",
    modelPosition: { size: 0 },
  });
  await m.refreshModel();
  finish({ fileName: "marker.png", base64: "x" });
  await pending;
  assert.deepEqual([...scene], ["user-item"]);
  assert.equal(m.getState().model.id, "b");
  await m.stop();
});
test("impact hits are spaced, no star effect is loaded and all temporary items leave at contact", async () => {
  let clock = 0;
  const hits = [],
    sounds = [];
  const { m, scene, calls } = setup({
    now: () => clock,
    onImpact: (p) => hits.push({ at: clock, ...p }),
    onSound: (k) => sounds.push(k),
  });
  m.setConfig({
    ...m.config,
    animationMode: "impact",
    maxConcurrent: 2,
    orbitDurationMs: 2000,
  });
  await m.refreshModel();
  m.consume(gift("i1", "g", 9));
  m.consume(gift("i2", "h", 1));
  await settle();
  clock = 2500;
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(hits.length, 1);
  assert.equal(hits[0].weight, 3);
  clock = 2550;
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(hits.length, 1);
  clock = 2800;
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(hits.length, 2);
  assert.ok(hits.every((hit) => hit.angle >= 30));
  assert.equal(calls.some(c=>c.type==='ItemLoadRequest'&&c.data.fileName==='fx.png'),false);
  assert.ok(hits[1].at - hits[0].at >= 250);
  assert.ok(
    calls.some(
      (c) => c.type === "ItemAnimationControlRequest" && c.data.opacity < 1,
    ),
  );
  assert.equal(sounds.filter((s) => s === "impact").length, 2);
  clock = 4000;
  await new Promise((r) => setTimeout(r, 85));
  assert.equal(m.getState().active.length, 0);
  assert.deepEqual([...scene], ["user-item"]);
  await m.stop();
});
test("model poll errors stop activity rather than polling every frame", async () => {
  let clock = 0;
  const { m, calls } = setup({ now: () => clock });
  await m.refreshModel();
  m.consume(gift("error"));
  await settle();
  const original = m.client.request.bind(m.client);
  m.client.request = (type, data) =>
    type === "CurrentModelRequest"
      ? Promise.reject(new Error("VTS unavailable"))
      : original(type, data);
  clock = 1000;
  await new Promise((r) => setTimeout(r, 110));
  assert.equal(m.getState().active.length, 0);
  assert.match(m.getState().error, /unavailable/);
  const n = calls.length;
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(calls.length, n);
  await m.stop();
});
test("VTS per-item movement errors clear the failed animation without repeating requests", async () => {
  const { m, scene } = setup();
  await m.refreshModel();
  const original = m.client.request.bind(m.client);
  m.client.request = async (type, data) =>
    type === "ItemMoveRequest"
      ? { movedItems: [{ success: false, errorID: 900 }] }
      : original(type, data);
  m.consume(gift("error"));
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(m.getState().active.length, 0);
  assert.deepEqual([...scene], ["user-item"]);
  assert.match(m.getState().error, /900/);
  await m.stop();
});
test("merges received while the first texture prepares do not lose count or restart orbit", async () => {
  let release;
  const counts = [];
  const { m, scene } = setup({
    prepareGift: async (gift, count) => {
      counts.push(count);
      if (counts.length === 1)
        await new Promise((r) => {
          release = r;
        });
      return { fileName: "gift.png", base64: "x" };
    },
  });
  await m.refreshModel();
  m.consume(gift("m1", "g", 2));
  await settle();
  m.consume(gift("m2", "g", 3));
  release();
  await settle();
  assert.equal(m.getState().active[0].count, 5);
  assert.deepEqual(counts, [2, 5]);
  assert.equal(scene.size, 2);
  await m.stop();
});
test("a new uncalibrated model blocks gift dispatch while old items unload", async () => {
  let release;
  const { m, setModel } = setup();
  await m.refreshModel();
  m.consume(gift("old"));
  await settle();
  const original = m.client.request.bind(m.client);
  m.client.request = async (type, data) => {
    if (type === "ItemUnloadRequest")
      await new Promise((r) => {
        release = r;
      });
    return original(type, data);
  };
  setModel({
    modelLoaded: true,
    modelID: "new",
    modelName: "New",
    modelPosition: { size: 0 },
  });
  const refresh = m.refreshModel();
  await settle();
  assert.equal(m.getState().model.id, "new");
  assert.equal(m.consume(gift("new")), false);
  release();
  await refresh;
  await m.stop();
});

test("persistent counts retain safe integers above one million", async () => {
  const { m } = setup();
  await m.refreshModel();
  m.consume(gift("big1", "g", 1000000));
  m.consume(gift("big2", "g", 2500000));
  await settle();
  assert.equal(m.getState().active[0].count, 3500000);
  await m.stop();
});

test("live orbit accepts only explicit positive giftDeltaCount, never cumulative or invented counts", async () => {
  const { m } = setup();
  await m.refreshModel();
  for (const [index, delta] of [
    undefined,
    null,
    0,
    -1,
    NaN,
    Infinity,
    "",
  ].entries()) {
    const message = {
      ...gift(`missing-${index}`),
      giftDeltaCount: delta,
      giftCount: 99,
    };
    assert.equal(m.consume(message), false);
  }
  const absent = { ...gift("no-count") };
  delete absent.giftDeltaCount;
  delete absent.giftCount;
  assert.equal(m.consume(absent), false);
  assert.equal(m.getState().active.length, 0);
  assert.equal(m.getState().queued.length, 0);
  assert.equal(m.consume(gift("valid", "g", 2)), true);
  await settle();
  assert.equal(m.getState().active[0].count, 2);
  await m.stop();
});
test("badge sort failure unloads both textures and stops queued workload", async () => {
  const { m, scene, calls } = setup();
  await m.refreshModel();
  m.consume(gift("original"));
  await settle();
  m.consume(gift("waiting", "h"));
  const original = m.client.request.bind(m.client);
  m.client.request = async (type, data) => {
    if (type === "ItemSortRequest" && data.itemInstanceID === "own-2")
      throw new Error("badge sort rejected");
    return original(type, data);
  };
  m.consume(gift("increment", "g", 2));
  await settle();
  assert.deepEqual([...scene], ["user-item"]);
  assert.equal(m.getState().active.length, 0);
  assert.equal(m.getState().queued.length, 0);
  assert.match(m.getState().error, /badge sort/);
  assert.equal(calls.filter((c) => c.type === "ItemLoadRequest").length, 2);
  await m.stop();
});
test("reopening calibration preserves geometry through model translation rotation and scaling", async () => {
  const { m, calls, setModel } = setup();
  const saved = { ...calibration, headX: 0.2 };
  m.setConfig({ ...m.config, calibrations: { a: saved } });
  await m.refreshModel();
  setModel({
    modelLoaded: true,
    modelID: "a",
    modelName: "A",
    modelPosition: { positionX: 1, positionY: 2, rotation: 90, size: 100 },
  });
  await m.beginCalibration();
  const loads = calls.filter((c) => c.type === "ItemLoadRequest");
  const ratio = 7.5 / 3.775;
  assert.ok(Math.abs(loads[0].data.positionX - (1 + 0.5 * ratio)) < 1e-12);
  assert.ok(Math.abs(loads[0].data.positionY - (2 - 0.2 * ratio)) < 1e-12);
  assert.ok(Math.abs(loads[1].data.positionX - 1) < 1e-12);
  assert.ok(Math.abs(loads[1].data.positionY - (2 - 0.35 * ratio)) < 1e-12);
  const result = await m.saveCalibration();
  assert.deepEqual(result.calibration, {...saved,headWidth:.3,headHeight:.25,orbitHitOffsetX:0,orbitHitOffsetY:0});
  await m.stop();
});

test('model rotation uses viewport aspect and preserves world placement across resizing',()=>{
 const p=transformPoint({x:.2,y:.3},{positionX:0,positionY:0,size:0,rotation:0,aspect:2},{positionX:0,positionY:0,size:0,rotation:90,aspect:2});
 assert.ok(Math.abs(p.x-.15)<1e-12);assert.ok(Math.abs(p.y+.4)<1e-12);
 const resized=transformPoint({x:.2,y:.3},{size:0,aspect:2},{size:0,aspect:1});assert.ok(Math.abs(resized.x-.4)<1e-12);assert.equal(resized.y,.3);
});

test('lowering persistent concurrency returns overflow to queue without losing counts',async()=>{
 const {m}=setup();m.setConfig({...m.config,maxConcurrent:3});await m.refreshModel();
 for(const id of ['a','b','c'])m.consume(gift('max-'+id,id,2));await settle();
 m.setConfig({...m.config,maxConcurrent:1});await settle();
 assert.equal(m.getState().active.length,1);assert.deepEqual(m.getState().queued.map(r=>[r.giftId,r.count]),[['b',2],['c',2]]);
 await m.clear(m.active[0].id);await settle();assert.equal(m.getState().active[0].giftId,'b');await m.stop();
});
