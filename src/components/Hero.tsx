import type { Channel } from '../data/types';
import Status from './Status';

export default function Hero({ channel, error }: { channel?: Channel; error?: boolean }) {
  return (
    <header className="hero" id="top">
      <div className="wrap hero-inner">
        <div>
          <span className="badge">무료 · 회원가입 없이 바로 다운로드</span>
          <h1>ChukPass 자료실</h1>
          <p>영상에서 본 핵심을 한 권으로. 과목별 요약노트 PDF를 받아 가세요.</p>
          {channel ? (
            <div className="hero-links">
              <a className="yt subscribe" href={channel.subscribe_url} target="_blank" rel="noopener">
                유튜브 구독하기
                <span className="sr-only"> (새 탭)</span>
              </a>
              <a className="yt" href={channel.url} target="_blank" rel="noopener">
                <i aria-hidden="true" />
                영상 보러 가기
                <span className="sr-only"> (새 탭)</span>
              </a>
            </div>
          ) : (
            <Status error={error} />
          )}
        </div>
        <img className="m" src="img/mascot-cheer.png" alt="ChukPass 마스코트" />
      </div>
    </header>
  );
}
