import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { Materials, Video } from '../data/types';

type Section = Materials['sections'][number];
function VideoLink({ video, now, time, heading = false }: { video: Video; now: Date; time?: number; heading?: boolean }) {
  if (video.public_at && now.getTime() < Date.parse(video.public_at)) {
    const date = new Date(Date.parse(video.public_at) + 9 * 3600000);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return <span>영상 {date.getUTCMonth() + 1}/{date.getUTCDate()}({days[date.getUTCDay()]}) {String(date.getUTCHours()).padStart(2, '0')}:{String(date.getUTCMinutes()).padStart(2, '0')} 공개</span>;
  }
  const label = heading ? `영상 보기: ${video.title}` : time === undefined ? '영상 보기' : `영상 ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}부터`;
  return <a href={`https://youtu.be/${video.id}${time === undefined ? '' : `?t=${time}`}`} target="_blank" rel="noopener">{label}<span className="sr-only"> (새 탭)</span></a>;
}
export default function SummaryCards({ section, now = new Date() }: { section: Section; now?: Date }) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const subjects = section.subjects ?? [];
  const subject = subjects[selected];
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = (selected + (event.key === 'ArrowRight' ? 1 : -1) + subjects.length) % subjects.length;
    setSelected(index);
    tabs.current[index]?.focus();
  }
  if (!subject) return null;
  return <section className="material-section summary-section" id={section.id} aria-labelledby={`${section.id}-heading`}>
    <div className="sh"><h2 id={`${section.id}-heading`}>{section.title}</h2>{section.tag && <span className="tag">{section.tag}</span>}</div>
    <p>{section.intro}</p><p>{section.notice}</p>
    {section.video && <p><a href={`https://youtu.be/${section.video.id}`} target="_blank" rel="noopener">개편 총정리 영상 보기<span className="sr-only"> (새 탭)</span></a></p>}
    <h3>요약 카드</h3>
    <div className="schedule-tabs" role="tablist" aria-label="요약 카드 과목">{subjects.map((item, index) => <button key={item.id} ref={el => { tabs.current[index] = el; }} id={`subject-tab-${item.id}`} role="tab" aria-selected={selected === index} aria-controls={`${section.id}-subject-panel`} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={onKeyDown}>{item.label} {item.title.replace(/^.*?[①②③④]\s*/, '')}</button>)}</div>
    <div role="tabpanel" id={`${section.id}-subject-panel`} aria-labelledby={`subject-tab-${subject.id}`}>
      <span className="sub" style={{ '--a': subject.accent } as CSSProperties}>{subject.label}</span>
      <h3>{subject.title}</h3><p>{subject.scope}</p>{subject.message && <p>{subject.message}</p>}
      {subject.video && <p><VideoLink video={subject.video} now={now} heading /></p>}
      <div className="summary-grid">{subject.cards.map(card => <article className="summary-card" key={card.id}>
        {card.image && <a href={card.image} target="_blank" rel="noopener"><img src={card.image} alt={card.alt} loading="lazy" /><span className="sr-only"> (새 탭)</span></a>}
        <h4>{card.title}</h4><ul>{card.points.map((point, index) => <li key={index}>{point}</li>)}</ul>
        {subject.video && <VideoLink video={subject.video} now={now} time={card.t} />}
      </article>)}</div>
    </div>
  </section>;
}
