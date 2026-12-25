// Chinese voices returned by Edge and verified by actual synthesis for 5.0.3.
export const EDGE_CHINESE_VOICES = [
  ['zh-CN-XiaoxiaoNeural', '晓晓（女）'], ['zh-CN-XiaoyiNeural', '晓伊（女）'],
  ['zh-CN-YunjianNeural', '云健（男）'], ['zh-CN-YunxiNeural', '云希（男）'],
  ['zh-CN-YunxiaNeural', '云夏（男）'], ['zh-CN-YunyangNeural', '云扬（男）'],
  ['zh-CN-liaoning-XiaobeiNeural', '晓北（女·东北话）'], ['zh-CN-shaanxi-XiaoniNeural', '晓妮（女·陕西话）'],
  ['zh-TW-HsiaoChenNeural', '晓臻（女·台湾国语）'], ['zh-TW-YunJheNeural', '云哲（男·台湾国语）'],
  ['zh-TW-HsiaoYuNeural', '晓雨（女·台湾国语）'], ['zh-HK-HiuGaaiNeural', '晓佳（女·粤语）'],
  ['zh-HK-HiuMaanNeural', '晓曼（女·粤语）'], ['zh-HK-WanLungNeural', '云龙（男·粤语）']
].map(([id, label]) => ({ id, label: label + '〔Edge 在线〕' }));
const voiceIds = new Set(EDGE_CHINESE_VOICES.map(voice => voice.id));
export function normalizeReadDanmakuVoice(voice) {
  return voiceIds.has(voice) ? voice : EDGE_CHINESE_VOICES[0].id;
}
