import Link from 'next/link';

export default function NotFound() {
  return (
    <div>
      <p>찾는 페이지가 없어요</p>
      <Link href="/">계산기로 가기</Link>
    </div>
  );
}
