import { ImageResponse } from 'next/og';
import { ogBackground, ogForeground } from '../../src/ui/theme';

export const dynamic = 'force-static';

// 기본 글꼴에 한글이 없어 이미지 글자는 영문 서비스 이름만 쓴다. 운영 시안은 public/og.png 로 바꿀 수 있다.
export async function GET(): Promise<Response> {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: ogBackground,
          color: ogForeground,
          fontSize: 88,
          fontWeight: 700,
        }}
      >
        Family Holiday Planner
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
