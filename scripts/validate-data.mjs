import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');

export function validateData(data, publicRoot = root) {
  const errors = [];
  const fail = (p) => {
    errors.push(p);
  };
  const str = (v, p) => {
    if (typeof v !== 'string' || !v.trim()) {
      fail(p);
    }
  };
  const arr = (v, p, fn) => {
    if (!Array.isArray(v)) {
      fail(p);
    } else {
      v.forEach((x, i) => fn(x, `${p}[${i}]`));
    }
  };
  const obj = (v, p) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) {
      fail(p);
      return false;
    }
    return true;
  };
  const date = (v, p) => {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v) {
      fail(p);
    }
  };
  const timestamp = (v, p) => {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(v) || Number.isNaN(Date.parse(v))) {
      fail(p);
    }
  };
  const url = (v, p) => {
    try {
      if (!['http:', 'https:'].includes(new URL(v).protocol)) {
        fail(p);
      }
    } catch {
      fail(p);
    }
  };
  const video = (v, p) => {
    if (typeof v !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(v)) {
      fail(p);
    }
  };
  function validateChannel() {
    const c = data.channel;
    if (obj(c, 'channel')) {
      for (const k of ['name', 'brand', 'handle', 'channel_id', 'intro']) {
        str(c[k], `channel.${k}`);
      }
      for (const k of ['url', 'subscribe_url']) {
        url(c[k], `channel.${k}`);
      }
      arr(c.topics, 'channel.topics', str);
      arr(c.playlists, 'channel.playlists', (x, p) => {
        if (!obj(x, p)) {
          return;
        }
        if (typeof x.id !== 'string' || !/^PL[A-Za-z0-9_-]+$/.test(x.id)) {
          fail(p + '.id');
        }
        str(x.title, p + '.title');
        video(x.thumbnail_video_id, p + '.thumbnail_video_id');
      });
    }
  }
  function validateMaterials() {
    const m = data.materials;
    if (obj(m, 'materials')) {
      arr(m.sections, 'materials.sections', (s, p) => {
        if (!obj(s, p)) {
          return;
        }
        str(s.id, p + '.id');
        str(s.title, p + '.title');
        if (!['open', 'soon', 'cards'].includes(s.status)) {
          fail(p + '.status');
        }
        if (s.status === 'soon') {
          str(s.message, p + '.message');
        }
        if (s.tag !== undefined) {
          str(s.tag, p + '.tag');
        }
        const checkVideo = (v, q) => {
          if (!obj(v, q)) return;
          video(v.id, q + '.id');
          str(v.title, q + '.title');
          if (v.public_at !== undefined) timestamp(v.public_at, q + '.public_at');
        };
        if (s.status === 'cards') {
          str(s.intro, p + '.intro');
          str(s.notice, p + '.notice');
          if (s.video !== undefined) checkVideo(s.video, p + '.video');
          const ids = new Set();
          if (!Array.isArray(s.subjects) || !s.subjects.length) fail(p + '.subjects');
          arr(s.subjects, p + '.subjects', (subject, q) => {
            if (!obj(subject, q)) return;
            for (const k of ['id', 'label', 'title', 'scope']) str(subject[k], q + '.' + k);
            if (typeof subject.accent !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(subject.accent)) fail(q + '.accent');
            if (subject.message !== undefined) str(subject.message, q + '.message');
            if (subject.video !== undefined) checkVideo(subject.video, q + '.video');
            if (!Array.isArray(subject.cards) || subject.cards.length < 1 || subject.cards.length > 20) fail(q + '.cards');
            arr(subject.cards, q + '.cards', (card, c) => {
              if (!obj(card, c)) return;
              str(card.id, c + '.id');
              if (ids.has(card.id)) fail(c + '.id');
              ids.add(card.id);
              str(card.title, c + '.title');
              if (!Array.isArray(card.points) || !card.points.length) fail(c + '.points');
              arr(card.points, c + '.points', str);
              if (card.image !== undefined) {
                str(card.image, c + '.image');
                str(card.alt, c + '.alt');
                if (typeof card.image === 'string') {
                  const target = path.resolve(publicRoot, card.image);
                  if (!target.startsWith(path.resolve(publicRoot) + path.sep) || !existsSync(target)) fail(c + '.image');
                }
              }
              if (card.t !== undefined && (!Number.isInteger(card.t) || card.t < 0 || !subject.video)) fail(c + '.t');
            });
          });
        }
        arr(s.items, p + '.items', (x, q) => {
          if (!obj(x, q)) {
            return;
          }
          for (const k of ['id', 'label', 'title', 'size', 'version', 'download_name']) {
            str(x[k], q + '.' + k);
          }
          if (typeof x.accent !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(x.accent)) {
            fail(q + '.accent');
          }
          if (!Number.isInteger(x.pages) || x.pages < 1) {
            fail(q + '.pages');
          }
          for (const k of ['file', 'cover']) {
            str(x[k], q + '.' + k);
            if (typeof x[k] === 'string') {
              const target = path.resolve(publicRoot, x[k]);
              if (!target.startsWith(path.resolve(publicRoot) + path.sep) || !existsSync(target)) {
                fail(q + '.' + k);
              }
            }
          }
        });
      });
    }
  }
  function validateVideos() {
    const v = data.videos;
    if (obj(v, 'videos')) {
      timestamp(v.updated_at, 'videos.updated_at');
      str(v.channel_id, 'videos.channel_id');
      arr(v.videos, 'videos.videos', (x, p) => {
        if (!obj(x, p)) {
          return;
        }
        video(x.id, p + '.id');
        str(x.title, p + '.title');
        timestamp(x.published, p + '.published');
      });
    }
  }
  function validateSchedule() {
    const s = data.schedule;
    if (obj(s, 'schedule')) {
      if (!Number.isInteger(s.year)) {
        fail('schedule.year');
      }
      if (obj(s.source, 'schedule.source')) {
        str(s.source.title, 'schedule.source.title');
        url(s.source.url, 'schedule.source.url');
        date(s.source.published, 'schedule.source.published');
      }
      date(s.checked_at, 'schedule.checked_at');
      arr(s.exams, 'schedule.exams', (x, p) => {
        if (!obj(x, p)) {
          return;
        }
        str(x.id, p + '.id');
        str(x.name, p + '.name');
        if (x.source !== undefined && obj(x.source, p + '.source')) {
          str(x.source.title, p + '.source.title');
          url(x.source.url, p + '.source.url');
          date(x.source.published, p + '.source.published');
          str(x.source.guide, p + '.source.guide');
        }
        if (x.checked_at !== undefined) date(x.checked_at, p + '.checked_at');
        if (x.notes !== undefined) arr(x.notes, p + '.notes', str);
        arr(x.rounds, p + '.rounds', (r, q) => {
          if (!obj(r, q)) {
            return;
          }
          if (!Number.isInteger(r.round) || r.round < 1) {
            fail(q + '.round');
          }
          if (![null, '필기', '실기'].includes(r.kind)) {
            fail(q + '.kind');
          }
          for (const k of ['apply', 'pre_score']) {
            if (k === 'pre_score' && r[k] === null) continue;
            if (!Array.isArray(r[k]) || r[k].length !== 2) {
              fail(q + '.' + k);
            } else {
              r[k].forEach((d, i) => date(d, `${q}.${k}[${i}]`));
            }
          }
          date(r.exam, q + '.exam');
          date(r.result, q + '.result');
          if (r.exam_end !== undefined) date(r.exam_end, q + '.exam_end');
          if (Array.isArray(r.apply) && !(r.apply[0] <= r.apply[1] && r.apply[1] < r.exam && r.exam <= (r.exam_end ?? r.exam) && (r.pre_score === null ? (r.exam_end ?? r.exam) < r.result : Array.isArray(r.pre_score) && (r.exam_end ?? r.exam) < r.pre_score[0] && r.pre_score[0] <= r.pre_score[1] && r.pre_score[1] <= r.result))) {
            fail(q + '.date_order');
          }
        });
      });
    }
  }
  validateChannel();
  validateMaterials();
  validateVideos();
  validateSchedule();
  return errors;
}

export function loadData(publicRoot = root) {
  const data = {};
  const errors = [];
  for (const name of ['channel', 'materials', 'videos', 'schedule']) {
    try {
      data[name] = JSON.parse(readFileSync(path.join(publicRoot, 'data', name + '.json'), 'utf8'));
    } catch (e) {
      errors.push(`${name}: ${e.message}`);
    }
  }
  return { data, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { data, errors } = loadData();
  errors.push(...validateData(data));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Data valid');
  }
}
