import { Actions, PhotoTop, pickPhoto } from '../components/Common';
import { OLD } from '../lib/site';

export default function NotFound() {
  return (
    <main>
      <PhotoTop photo={pickPhoto('404')} className="page-hero">
        <h1 className="page-title">페이지를 찾을 수 없습니다</h1>
        <h2 className="page-sub">주소가 바뀌었거나 없는 페이지입니다</h2>
        <p className="page-lead"><a href={OLD.find}>동네 찾기</a>에서 찾아보시거나 전화 주세요.</p>
        <Actions />
      </PhotoTop>
    </main>
  );
}
