import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-lg font-bold text-foreground">찾는 페이지가 없어요</p>
      <Link href="/" className="text-primary underline focus-visible:ring-2 focus-visible:ring-ring">
        계산기로 가기
      </Link>
    </div>
  );
}
