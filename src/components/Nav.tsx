export default function Nav() {
  return (
    <nav>
      <div className="wrap nav">
        <a className="brand" href="#top">
          <img src="img/favicon.png" alt="" />
          ChukPass
        </a>
        <a href="#materials">자료실</a>
        <a href="#videos">영상</a>
        <a href="#schedule">시험 일정</a>
        <a href="#about">채널 소개</a>
      </div>
    </nav>
  );
}
