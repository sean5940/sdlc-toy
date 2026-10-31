export function HomeIntro() {
  return (
    <section className="mx-auto max-w-xl px-4 pb-8">
      <h2 className="mb-2 text-lg font-bold">이렇게 써요</h2>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
        <li>아이가 다니는 초등학교 이름을 입력해 목록에서 고르세요.</li>
        <li>그 초등학교의 재량휴업일과 방학, 나라가 정한 공휴일이 한 달력에 모여요.</li>
        <li>내가 쓸 수 있는 연차 일수를 넣으면 주말과 휴업일 사이를 이어 붙일 날을 알려 드려요.</li>
        <li>결과에서는 연차를 붙일 날짜와 쉬는 기간을 보여 드리고, 달력의 날짜마다 어떤 날인지 표시해요.</li>
        <li>학교마다 휴업일이 달라서 같은 연차로도 가족마다 가장 길게 쉬는 기간이 다르게 나와요.</li>
      </ol>
    </section>
  );
}
