import { useRef, useState } from 'react';
import type { Schedule as ScheduleData } from '../data/types';
import { dDay, examDate, formatDate, koreanToday, nextExams, nextRound, period, roundName, roundStatus } from '../data/schedule';
import Status from './Status';

type Props = { data: ScheduleData | null | undefined; error?: boolean; today?: string };

export function NextExams({ data, error, today = koreanToday() }: Props) {
  const next = data ? nextExams(data, today) : [];
  return <section id="next" aria-labelledby="next-heading"><div className="sh"><h2 id="next-heading">다음 시험</h2></div>
    {!data ? <Status error={error} /> : next.length === 0 ? <p>2027년 일정이 모두 끝났습니다. 새 공고를 기다려 주세요</p> :
      <div className="next-grid">{next.map(({ exam, round }) => <article className="schedule-card" key={exam.id}>
        <h3>{exam.name} · {roundName(round)}</h3>
        <p>{examDate(round)} <strong>{roundStatus(round, today) === '시험 기간' ? '시험 기간' : dDay(round.exam, today)}</strong></p>
        <p>원서접수 {period(round.apply)} <span className={roundStatus(round, today) === '접수 중' ? 'applying' : ''}>{roundStatus(round, today)}</span></p>
      </article>)}</div>}
  </section>;
}

export function Schedule({ data, error, today = koreanToday() }: Props) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const exam = data?.exams[selected];
  const next = exam && nextRound(exam.rounds, today);
  const showPreScore = exam?.rounds.some(round => round.pre_score !== null);
  const source = exam?.source ?? data?.source;
  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (!data || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = (selected + (event.key === 'ArrowRight' ? 1 : -1) + data.exams.length) % data.exams.length;
    setSelected(index);
    tabs.current[index]?.focus();
  }
  return <section id="schedule" aria-labelledby="schedule-heading"><div className="sh"><h2 id="schedule-heading">시험 일정</h2></div>
    {!data || !exam ? <Status error={error} /> : <>
      <div className="schedule-tabs" role="tablist" aria-label="시험 종목">{data.exams.map((item, index) => <button key={item.id} ref={el => { tabs.current[index] = el; }} id={`tab-${item.id}`} role="tab" aria-selected={selected === index} aria-controls="schedule-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={onKeyDown}>{item.name}</button>)}</div>
      <div role="tabpanel" id="schedule-panel" aria-labelledby={`tab-${exam.id}`}><div className="table-scroll"><table>
        <thead><tr><th scope="col">회차</th><th scope="col">원서접수</th><th scope="col">시험일</th>{showPreScore && <th scope="col">사전점수 공개</th>}<th scope="col">합격 발표</th></tr></thead>
        <tbody>{exam.rounds.map((round, index) => <tr key={`${round.round}-${round.kind}-${index}`} className={round === next ? 'next-round' : roundStatus(round, today) === '시험 끝' ? 'past-round' : ''}>
          <th scope="row">{roundName(round)} {round === next && <span className="next-label">다음 시험</span>}</th><td>{period(round.apply)}</td><td>{examDate(round)}</td>{showPreScore && <td>{round.pre_score ? period(round.pre_score) : '—'}</td>}<td>{formatDate(round.result)}</td>
        </tr>)}</tbody>
      </table></div></div>
      {exam.notes?.map(note => <p className="schedule-source" key={note}>{note}</p>)}
      <p className="schedule-source"><a href={source?.url} target="_blank" rel="noopener">{source?.title}<span className="sr-only"> (새 탭)</span></a> · 확인 {exam.checked_at ?? data.checked_at}</p>
      <p className="schedule-source">{exam.source?.guide ?? '자료: 한국데이터산업진흥원 2027년도 데이터자격검정 시행 공고. 일정은 바뀔 수 있으니 접수 전 데이터자격검정 사이트에서 확인하세요.'}</p>
    </>}
  </section>;
}
