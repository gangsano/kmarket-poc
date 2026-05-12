export default function SearchScreen({
  mapsReady,
  addrInputRef,
  addrInput,
  onAddrChange,
  onAddrInput,
  onAddrFocus,
  onBack,
  predictions,
  predEmptyVisible,
  onPickPrediction,
}) {
  return (
    <div className="search-screen">
      <div className="header header--plain">
        <button type="button" className="back" aria-label="뒤로" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        배송지 설정
      </div>
      <div className="page-pad" style={{ paddingTop: 4 }}>
        <form className="search-wrap" onSubmit={onAddrInput}>
          <span className="icon" />
          <input
            ref={addrInputRef}
            className="inp"
            type="text"
            placeholder="주소 검색"
            autoComplete="off"
            spellCheck={false}
            value={addrInput}
            onChange={onAddrChange}
            onFocus={onAddrFocus}
            disabled={!mapsReady}
          />
        </form>
        <div className="pred-scroll">
          {predictions.length > 0 ? (
            <ul className="pred-list">
              {predictions.map((pr) => {
                const main = pr.displayName || "";
                const sub = pr.formattedAddress || "";
                return (
                  <li key={pr.id} onClick={() => mapsReady && onPickPrediction(pr)}>
                    <div className="pred-main">{main}</div>
                    {sub ? <div className="pred-sub">{sub}</div> : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {predEmptyVisible ? <div className="pred-empty">검색 결과가 없습니다.</div> : null}
        </div>
      </div>
    </div>
  );
}
