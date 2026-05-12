export default function DetailScreen({ pickedAddr, onBack, nick, setNick }) {
  return (
    <div className="detail-screen">
      <div className="header header--plain">
        <button type="button" className="back" aria-label="뒤로" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        상세 배송지 입력
      </div>
      <div className="page-pad">
        <div className="section">
          <div className="addr-title">{pickedAddr}</div>
          <input className="inp inp-block" type="text" placeholder="상세 주소를 입력해 주세요." />
          <div className="hint">건물, 층, 호수 등</div>
        </div>
        <div className="section">
          <div className="label">이름</div>
          <input className="inp inp-block" type="text" placeholder="이름을 입력해 주세요." />
        </div>
        <div className="section">
          <div className="label">휴대전화번호</div>
          <input className="inp inp-block" type="text" placeholder="휴대전화번호를 입력해 주세요." />
        </div>
        <div className="section">
          <div className="label">배송지 별칭 선택</div>
          <div className="nick-row">
            <button type="button" className={`nick${nick === "home" ? " on" : ""}`} onClick={() => setNick("home")}>
              <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none">
                <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-7H10v7H5a1 1 0 0 1-1-1v-9.5z" />
              </svg>
              집
            </button>
            <button type="button" className={`nick${nick === "work" ? " on" : ""}`} onClick={() => setNick("work")}>
              <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none">
                <path d="M6 21V8l6-4 6 4v13" />
                <path d="M9 21v-5h6v5" />
                <path d="M9 12h2" />
                <path d="M13 12h2" />
              </svg>
              직장
            </button>
            <button type="button" className={`nick${nick === "etc" ? " on" : ""}`} onClick={() => setNick("etc")}>
              <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none">
                <path d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10z" />
                <circle cx="12" cy="11" r="2.5" />
              </svg>
              기타
            </button>
          </div>
        </div>
        <div style={{ flex: 1, minHeight: 12 }} />
        <button type="button" className="btn-submit" disabled>
          장보러 가기
        </button>
      </div>
    </div>
  );
}
