#!/bin/sh
# 가족 연휴 계산기 웹 빌드. SITE_BASE_URL 이 꼭 필요하다.
# 사용: SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh
set -eu

cd "$(dirname "$0")/.."

SITE_BASE_URL="${SITE_BASE_URL:-}"
SITE_BASE_URL="${SITE_BASE_URL%/}"

case "$SITE_BASE_URL" in
  http://?* | https://?*) ;;
  *)
    echo "SITE_BASE_URL 이 비었거나 http:// 또는 https:// 로 시작하지 않는다: '$SITE_BASE_URL'" >&2
    exit 1
    ;;
esac

case "$SITE_BASE_URL" in
  *"|"* | *"&"* | *"\\"* | *" "*)
    echo "SITE_BASE_URL 에 | & \\ 공백을 쓸 수 없다: '$SITE_BASE_URL'" >&2
    exit 1
    ;;
esac

flutter build web --release -t lib/main_holiday_planner.dart \
  --dart-define=GA4_MEASUREMENT_ID="${GA4_MEASUREMENT_ID:-}"

for f in index.html faq.html robots.txt llms.txt sitemap.xml sitemap-pages.xml; do
  sed "s|__SITE_BASE_URL__|$SITE_BASE_URL|g" "web_holiday_planner/$f" > "build/web/$f"
done

if grep -rq "__SITE_BASE_URL__" build/web; then
  echo "build/web 에 __SITE_BASE_URL__ 자리표시가 남았다" >&2
  exit 1
fi
