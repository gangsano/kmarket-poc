export default function MainScreen({ onOpenSearch }) {
  return (
    <div className="main-screen">
      <div className="header">배송지 설정</div>
      <div className="page-pad">
        <h1>배송지를 설정해 주세요.</h1>
        <div className="search-wrap">
          <span className="icon" />
          <input
            className="inp"
            type="text"
            placeholder="주소 검색"
            readOnly
            tabIndex={0}
            onClick={onOpenSearch}
            onFocus={onOpenSearch}
          />
        </div>
        <button type="button" className="btn-locate">
          현 위치로 찾기
        </button>
      </div>
    </div>
  );
}
