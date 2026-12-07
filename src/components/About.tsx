import type { Channel } from '../data/types';
import Status from './Status';

export default function About({ channel, error }: { channel?: Channel; error?: boolean }) {
  return (
    <section id="about" aria-labelledby="about-heading">
      <div className="sh">
        <h2 id="about-heading">채널 소개</h2>
      </div>
      {channel ? (
        <div className="about">
          <h3>{channel.name} · {channel.brand}</h3>
          <p>{channel.intro}</p>
          <div className="topics">
            {channel.topics.map(topic => (
              <span className="tag" key={topic}>{topic}</span>
            ))}
          </div>
          <div className="hero-links">
            <a className="yt subscribe" href={channel.subscribe_url} target="_blank" rel="noopener">구독하기<span className="sr-only"> (새 탭)</span></a>
            <a className="yt" href={channel.url} target="_blank" rel="noopener">채널 보기<span className="sr-only"> (새 탭)</span></a>
          </div>
        </div>
      ) : (
        <Status error={error} />
      )}
    </section>
  );
}
