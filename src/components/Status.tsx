export default function Status({ error }: { error?: boolean }) {
  return error ? (
    <p role="alert">
      불러오지 못했습니다. {' '}
      <a href="https://www.youtube.com/@%EC%B6%95-%ED%95%A9%EA%B2%A9" target="_blank" rel="noopener">유튜브 채널 보기<span className="sr-only"> (새 탭)</span></a>
    </p>
  ) : (
    <div className="skeleton" aria-label="불러오는 중" />
  );
}
