import type { CSSProperties } from 'react';
import type { Materials as MaterialsData } from '../data/types';
import Status from './Status';

export default function Materials({ data, error }: { data?: MaterialsData; error?: boolean }) {
  return (
    <section id="materials" aria-labelledby="materials-heading">
      <h2 id="materials-heading" className="sr-only">자료실</h2>
      {data ? data.sections.map(section => (
        <div className="material-section" id={section.id} key={section.id}>
          <div className="sh">
            <h2>{section.title}</h2>
            {section.tag && <span className="tag">{section.tag}</span>}
          </div>
          {section.intro && <p>{section.intro}</p>}
          {section.facts && <ul className="material-facts">{section.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>}
          {section.video && <p className="material-video"><a href={`https://youtu.be/${section.video.id}`} target="_blank" rel="noopener">개편 총정리 영상 보기<span className="sr-only"> (새 탭)</span></a></p>}
          {section.status === 'soon' ? (
            <>
              <div className="soon"><b>준비 중</b>{section.message}</div>
            </>
          ) : (
            <div className="grid">
              {section.items.map(item => (
                <article className="card" key={item.id}>
                  <img className="cv" src={item.cover} alt={`${item.label} 요약노트 표지`} loading="lazy" />
                  <div className="cb">
                    <span className="sub" style={{ '--a': item.accent } as CSSProperties}>{item.label}</span>
                    <h3>{item.title}</h3>
                    <p className="meta">{item.pages}쪽 · {item.size} · {item.version}</p>
                    <div className="btns">
                      <a className="btn dl" href={item.file} download={item.download_name}>⬇ 다운로드</a>
                      <a className="btn view" href={item.file} target="_blank" rel="noopener">바로 보기<span className="sr-only"> (새 탭)</span></a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )) : <Status error={error} />}
    </section>
  );
}
