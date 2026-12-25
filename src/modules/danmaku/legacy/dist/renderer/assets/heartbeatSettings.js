const bounded=(value,min,max,fallback)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;

// Shared by main-process configuration migration and both output renderers.
export function normalizeHeartbeatSettings(value={}, fallbackEnabled=true){
 return {
  heartbeatEnabled:typeof value?.heartbeatEnabled==='boolean'?value.heartbeatEnabled:fallbackEnabled,
  heartbeatInterval:bounded(value?.heartbeatInterval,.65,2.5,1),
  heartbeatStrength:bounded(value?.heartbeatStrength,3,54,9),
  heartbeatHeartSize:bounded(value?.heartbeatHeartSize,6,60,10),
 };
}
