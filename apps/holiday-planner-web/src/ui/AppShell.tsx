'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type React from 'react';
import { ConsentGatedAnalytics, currentPageLocation } from '../analytics/consentAnalytics';
import { createGtagTransport } from '../analytics/gtagTransport';
import { createHttpPlannerApi } from '../api/plannerApi';
import { createLocalStoragePlannerStore } from '../storage/plannerStore';
import { AppFrame } from './AppFrame';
import { PlannerProvider } from './PlannerProvider';
import type { PlannerNavigator } from './PlannerProvider';

// 실제 앱에서 실제 구현 네 가지(HTTP 요청·브라우저 저장소·분석 전송·Next 라우터)를 꽂는다.
export function AppShell(props: { children: React.ReactNode }): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const [deps] = useState(() => {
    const store = createLocalStoragePlannerStore();
    return {
      api: createHttpPlannerApi(),
      store,
      analytics: new ConsentGatedAnalytics({
        store,
        createTransport: () => createGtagTransport(process.env.GA4_MEASUREMENT_ID ?? ''),
        pageLocation: () => currentPageLocation(),
      }),
    };
  });
  const navigator = useMemo<PlannerNavigator>(
    () => ({
      push: (path) => router.push(path),
      replace: (path) => router.replace(path),
    }),
    [router],
  );

  return (
    <PlannerProvider api={deps.api} store={deps.store} analytics={deps.analytics} navigator={navigator}>
      <AppFrame path={pathname}>{props.children}</AppFrame>
    </PlannerProvider>
  );
}
