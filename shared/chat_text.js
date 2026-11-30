import { countGraphemes } from 'unicode-segmenter/grapheme';
// One pinned Unicode segmentation implementation is bundled on both sides.
export const MAX_CHARACTERS = 300;
export const countCharacters = text => countGraphemes(text);
export function messageText(value) {
  if (typeof value !== 'string' || value.length > 12000) throw new Error('訊息格式錯誤');
  const text = value.replace(/\r\n?/g, '\n').trim();
  if (!text || !/[^\s\u200B-\u200F\u2060\uFEFF]/u.test(text)) throw new Error('不能傳送空白訊息');
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u.test(text)) throw new Error('訊息包含不支援的控制字元');
  if (countCharacters(text) > MAX_CHARACTERS) throw new Error('每則最多 300 個字元');
  return text;
}
