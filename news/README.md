# 웰다잉 뉴스 위클리 데이터

자료실 > 웰다잉 뉴스 탭이 이 폴더의 JSON을 읽어 화면에 보여줍니다.

## 흐름
1. 매주 토요일 아침 예약 작업이 초안을 `news/drafts/YYYY-MM-DD.json`(초안 작성일)으로 올립니다.
   - 미리보기: `https://deathcafe.co.kr/library.html#draft-YYYY-MM-DD` (메뉴에 노출되지 않음)
2. 운영자(차준택)가 검토 후 "게시해줘"라고 요청하면:
   - 수정 사항 반영
   - 파일을 `news/YYYY-MM-DD.json`으로 옮기고 drafts의 파일은 삭제
   - `news/index.json`의 `issues` 배열 **맨 앞**에 요약 항목 추가
   - `python3 tools/build.py` 실행 → `news/YYYY-MM-DD.html` 개별 페이지, `sitemap.xml`, `rss.xml` 갱신
     (실행을 잊어도 GitHub Actions가 push 직후 자동으로 만들어 줍니다)
   - 게시 주소: `https://deathcafe.co.kr/news/YYYY-MM-DD.html`
     (예전 주소 `library.html#news-YYYY-MM-DD`는 새 주소로 자동 이동)

## 호 파일 형식 (`news/YYYY-MM-DD.json`)
```json
{
  "id": "2026-10-10",
  "no": 1,
  "title": "웰다잉 뉴스 위클리 제1호",
  "range": "2026. 10. 3. ~ 10. 9.",
  "date": "2026. 10. 10.",
  "sum": "목록에 보일 한 줄 요약 (이번 주 흐름)",
  "lead": "여는 말 2~3문장",
  "care": false,
  "items": [
    {
      "f": 2,
      "headline": "직접 쓴 제목",
      "summary": "직접 쓴 요약 2~3문장 (원문 문장 복사 금지)",
      "source": "언론사명",
      "sourceDate": "2026. 10. 7.",
      "url": "https://원문주소",
      "comment": "차준택의 시선 1~2문장"
    }
  ]
}
```
- `f`: 강의 분야 번호 — 0 왜 죽음학인가, 1 죽음과 죽어감, 2 생애말기와 연명의료, 3 죽음준비, 4 보험과 상속: 떠나기 전, 떠난 뒤
- `care`: 자살·고독사 등 민감 기사가 포함되면 `true` (109 상담전화 안내가 붙음)
- `related`: 글 하단에 보일 추천 한 편(선택). 아래 "추천 한 편" 참고
- `no`: 게시된 호 기준 일련번호 (index.json의 가장 큰 no + 1)

## 자가진단 안내 (2026-12-25 추가)
- 호 하단에 '직접 해 보는 웰다잉' 3종 세트(자가진단·나를 남기는 한 줄·죽음준비계획서)가 자동으로 들어갑니다. JSON에 따로 쓰지 않습니다. `care: true`인 호는 109 안내가 상자로 보이고, 3종 세트의 제목이 부드러운 문장으로 바뀝니다.
- 문구는 `tools/build.py`의 `news_check`와 `library.html`의 `openIssue`(초안 미리보기)를 함께 고칩니다.

## 추천 한 편 (2026-12-25 추가, 매 호 초안에 넣음)
- 호 파일 맨 바깥 단계에 넣습니다: `"related": {"kind": "브런치", "title": "...", "url": "https://brunch.co.kr/@ujuboygpqn/36"}`
- `library/related-catalog.json`의 `items`에서만 고르고 `kind`·`title`·`url`을 그대로 옮깁니다. 없는 주소를 만들지 않습니다.
- 그 주 5건 중 한 건의 주제나 여는 말의 흐름과 분명히 이어지는 것 1편. 비슷하게 맞으면 유튜브(특히 영화를 다룬 롱폼)를 먼저 고릅니다. 억지스러우면 넣지 않습니다.
- 최근 4개 호와 `library/related.json`의 최근 글에서 쓴 것은 되도록 피합니다.
- `care: true`인 호에는 topics에 `(민감)`이 있는 것을 쓰지 않습니다.
- 검토 메일에는 추천한 제목·주소와 고른 이유 한 줄을 함께 적습니다.
- 글 하단의 유튜브·브런치 채널 주소는 자동으로 들어가므로 따로 쓰지 않습니다.

## index.json 항목 형식
```json
{ "id": "2026-10-10", "no": 1, "title": "...", "range": "...", "sum": "..." }
```

## 검색 노출 (2026-10-10 추가)
- 자료실 자료 1건 = `library/<id>.html`, 뉴스 1호 = `news/<id>.html` 페이지가 `tools/build.py`로 생성됩니다.
- 생성된 HTML은 직접 고치지 마세요. 원본(구글 시트, news/*.json)을 고친 뒤 다시 생성합니다.
- 홈페이지 `index.html`의 `google-site-verification`, `naver-site-verification` 태그와
  `msvalidate.01`(Bing) 태그, `robots.txt`의 다음(Daum) 인증 줄은 검색엔진 소유확인용이므로 지우지 마세요.

## 특별 소식 (2026-11-01 추가)
- 주간 호와 별도로 행사·강좌 안내 등을 바로 올릴 때 사용합니다.
- 파일 형식은 같고 `no` 대신 `"label": "특별 소식"`을 넣습니다. 목록·홈 화면에 "제N호" 대신 이 글자가 보입니다.
- 선택 항목 `note`: 하단 안내문(기본값: 기사 요약 안내)을 바꿉니다. 항목의 `url`은 없어도 됩니다.
- **정기 호 번호(`no`)를 정할 때는 특별 소식(`no` 없음)을 건너뛰고** 정기 호 중 가장 큰 no + 1을 씁니다.
