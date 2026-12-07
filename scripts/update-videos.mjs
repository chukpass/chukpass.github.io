import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

function decode(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, code) => {
    const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
    if (code[0] !== '#') return named[code] ?? entity;
    const number = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    if (!Number.isInteger(number) || number <= 0 || number > 0x10ffff || (number >= 0xd800 && number <= 0xdfff)) throw new Error('Invalid XML entity');
    return String.fromCodePoint(number);
  });
}

export function parseFeed(xml) {
  if (!/<feed(?:\s|>)/.test(xml) || !/<\/feed\s*>/.test(xml)) throw new Error('Invalid feed');
  const entries = [...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry\s*>/g)];
  if ((xml.match(/<entry(?:\s|>)/g) || []).length !== entries.length) throw new Error('Invalid entry');
  return entries.map(([, entry]) => {
    const field = name => {
      const match = entry.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
      if (!match) throw new Error(`Missing ${name}`);
      return decode(match[1].trim());
    };
    const id = field('yt:videoId');
    const title = field('title');
    const date = new Date(field('published'));
    if (!/^[\w-]{11}$/.test(id) || !title || Number.isNaN(date.getTime())) throw new Error('Invalid video');
    return { id, title, published: date.toISOString().replace(/\.\d{3}Z$/, 'Z') };
  });
}

export async function updateVideos({ dataDir = resolve('public/data'), fetchFeed = fetch } = {}) {
  try {
    const channel = JSON.parse(await readFile(resolve(dataDir, 'channel.json'), 'utf8'));
    if (!/^UC[\w-]{22}$/.test(channel.channel_id)) throw new Error('Invalid channel ID');
    const response = await fetchFeed(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channel_id}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const videos = parseFeed(await response.text());
    if (!videos.length) throw new Error('Empty feed');
    const updated_at = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    await writeFile(resolve(dataDir, 'videos.json'), JSON.stringify({ updated_at, channel_id: channel.channel_id, videos }, null, 2) + '\n', 'utf8');
  } catch (error) {
    console.warn(`영상 목록 갱신 실패: ${error.message}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await updateVideos();
}
