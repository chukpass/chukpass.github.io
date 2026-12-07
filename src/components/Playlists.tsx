import type { Channel } from '../data/types';
import Status from './Status';

export default function Playlists({ channel, error }: { channel?: Channel; error?: boolean }) {
  return (
    <section id="playlists" aria-labelledby="playlists-heading">
      <div className="sh">
        <h2 id="playlists-heading">재생목록</h2>
      </div>
      {channel ? (
        <div className="video-grid">
          {channel.playlists.map(list => (
            <article className="card" key={list.id}>
              <img className="video-media" src={`https://i.ytimg.com/vi/${list.thumbnail_video_id}/hqdefault.jpg`} alt="" loading="lazy" />
              <div className="cb">
                <h3>{list.title}</h3>
                <a className="btn view" href={`https://www.youtube.com/playlist?list=${list.id}`} target="_blank" rel="noopener">재생목록 보기<span className="sr-only"> (새 탭)</span></a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Status error={error} />
      )}
    </section>
  );
}
