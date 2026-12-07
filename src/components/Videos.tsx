import { useState } from 'react';
import type { Channel, Videos as VideosData } from '../data/types';
import Status from './Status';

export default function Videos({ data, channel, error }: { data?: VideosData; channel?: Channel; error?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState<string>();
  return (
    <section id="videos" aria-labelledby="videos-heading">
      <div className="sh">
        <h2 id="videos-heading">최근 영상</h2>
      </div>
      {data ? (
        <>
          {data.videos.length === 0 && <p>영상 목록을 준비 중입니다</p>}
          <div className="video-grid">
            {data.videos.slice(0, expanded ? 12 : 6).map(video => (
              <article className="card" key={video.id}>
                {playing === video.id ? (
                  <iframe className="video-media" src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                ) : (
                  <button className="video-button" type="button" aria-label={`${video.title} 재생`} onClick={() => setPlaying(video.id)}>
                    <img className="video-media" src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" />
                    <span aria-hidden="true">▶</span>
                  </button>
                )}
                <div className="cb">
                  <h3 className="video-title">
                    <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener">{video.title}<span className="sr-only"> (새 탭)</span></a>
                  </h3>
                  <p className="meta">{new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date(video.published)).replaceAll('-', '.')}</p>
                </div>
              </article>
            ))}
          </div>
          {!expanded && data.videos.length > 6 && <button className="more" type="button" onClick={() => setExpanded(true)}>더 보기</button>}
        </>
      ) : (
        <Status error={error} />
      )}
      {channel && <a className="more" href={`${channel.url.replace(/\/$/, '')}/videos`} target="_blank" rel="noopener">채널에서 전체 보기<span className="sr-only"> (새 탭)</span></a>}
    </section>
  );
}
