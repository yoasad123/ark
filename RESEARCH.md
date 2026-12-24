# 조사 자료 · 근거 (2026-12-10 기준)

사이트(index.html)에 들어간 숫자와 결정의 근거를 모은 문서예요. 개인 결제 내역, 카드 번호, 이름, 이메일, 거래 ID 같은 개인정보는 넣지 않았어요.

## 1. 환율

- CNY·TWD·HKD → KRW 환율은 USD 기준 3개 소스의 **중앙값**이에요.
  - open.er-api.com/v6/latest/USD
  - fawazahmed0 currency-api (cdn.jsdelivr.net)
  - frankfurter.dev
- 결제한 날의 환율은 fawazahmed0와 frankfurter의 날짜별 API로 가져와요.

## 2. 비리비리(중국 서버) 결제 통화별 가격: 고정 배율

게임 가격(¥)을 다른 통화로 바꿀 때 실시간 환율이 아니라 **고정 배율**을 써요. 게임·결제 화면에서 본 가격으로 맞췄어요.

| ¥ | TWD | HKD | USD |
|---|---|---|---|
| 30 | NT$139 | HK$34.50 | US$4.50 |
| 168 | NT$775 | HK$193.20 | – |
| 328 | NT$1,513 | HK$377.20 | US$49.20 |
| 648 | NT$2,988 | HK$745.20 | – |

- TWD = ceil(¥ × 4.61)
- HKD = ¥ × 1.15 (소수 2자리)
- USD = ¥ × 0.15 (소수 2자리)
- 참고: https://fenq.com/bilibili-game-international-payment-alipay-paypal-experience-diary/

## 3. 결제 경로

- **CNY는 알리페이, TWD·HKD·USD는 페이팔**로 결제해요.

### 알리페이 해외카드 수수료
- 한 건에 **¥200 이하는 무료**예요.
- **¥200을 넘으면 결제 금액 전체에 3%**가 붙어요. ¥200을 넘은 부분만이 아니에요.
- 한국에서 발급한 **유니온페이** 카드는 **2026-12-31까지 3% 면제**예요.
  - 유니온페이 인터내셔널 안내: https://m.unionpayintl.com/cardholderServ/serviceCenter/merchant/900530376767?type=1
  - NH농협카드 보도자료: https://www.insightkorea.co.kr/news/articleView.html?idxno=258757
- **마스터카드 3% 면제 이벤트는 못 찾았어요.**
  - NH농협 마스터카드 알리페이 이벤트(2026-09-08~12-31)는 중국 현지에서 ¥300 이상 결제하면 ¥30을 깎아주는 쿠폰이에요. 수수료 면제가 아니에요.
  - 출처: http://plus-lo.co.kr/card/71522
- 기본 규칙 기사: https://www.fnnews.com/news/202612070630241839

### 페이팔
- 결제 화면에서 고르는 건 **결제 통화**예요.
  - **외화 그대로**(TWD 등): 해당 통화로 청구돼요. 외화 잔액에서 빠지거나 카드사가 환전할 수 있어요. 페이팔 환전은 없어요.
  - **USD 사용**: 페이팔이 TWD·HKD를 USD로 환전하고, 환전 수수료 **1.00%**가 붙어요. 페이팔 화면 용어는 `사용 가능한 통화 옵션` → `통화 옵션` → `TWD 사용 / USD 사용`이에요.
- 페이팔 한국 공식 수수료표(2025-07-30 개정)에서 "결제대금을 보내거나 환불을 받을 때 이뤄지는 환전"이 1.00%예요.
  - https://www.paypal.com/kr/digital-wallet/paypal-consumer-fees
  - https://www.paypalobjects.com/marketing/ua/pdf/KR/ko/kr-ko-consumer-fees-30-jul-2025.pdf
- 예전 코드에 있던 1.3%는 근거가 없어서 1.00%로 바꿨어요.

## 4. 카드 해외결제 수수료

### 브랜드 수수료 (국제 브랜드사)
| 브랜드 | 수수료 |
|---|---|
| 비자 | 1.1% (구형 카드 1.0%) |
| 마스터 | 1.0% |
| 유니온페이 | 0.6~0.8% (사이트는 0.8%로 계산) |
| 아멕스 | 1.4% |
| JCB | 0% |

### 카드사 해외서비스 수수료
| 카드사 | 신용 | 체크 |
|---|---|---|
| 신한 | 0.18% | 0.2% |
| 현대 | 0.18% | – |
| 삼성 | 0.2% | – |
| 롯데 | 0.2% | – |
| 하나 | 0.2% | 건당 $0.5 |
| KB국민 | 0.25% | – |
| NH농협 | 0.25% | 건당 $0.5 |
| 우리 | 0.3% | 건당 $0.5 |
| BC | 0~0.35% (은행마다 다름) | – |
| 씨티 | 0.25% | – |

- 출처는 각 카드사 이용안내·상품설명서예요. 예:
  - 신한 shinhancard.com 해외이용 안내
  - 하나 hanacard.co.kr
  - 현대 hyundaicard.com 상품설명서
  - 롯데 lottecard.co.kr
  - 카드고릴라 정리: https://www.card-gorilla.com/contents/detail/4045

### 트래블 카드
- 해외결제 수수료 0%와 환율 우대가 특징인 카드를 묶어서 "트래블"로 표시해요.
  - 하나 트래블로그, 트래블월렛, 토스뱅크, 신한 SOL트래블, KB 트래블러스, 우리 위비트래블, NH 트래블리 등
- **결제 통화를 그 카드가 지원해야** 0%예요. 카드별 TWD·HKD 지원 여부는 아직 확인하지 않았어요.

### 적용 순서
- **CNY:** 게임 가격 → (¥200 초과, 면제 미적용) 알리페이 3% → 카드 수수료
- **TWD·HKD:** 게임 가격(고정 배율) → 페이팔에서 USD로 바꿀 때만 1% 반영 → 카드 수수료. 처음부터 USD로 표시된 가격에는 이 1%를 더하지 않아요.

## 5. 패키지 데이터

- **데이터 출처:** 一图流(yituliu) `https://backend.yituliu.cn/item/v5/store/pack`
- **대조:** PRTS 위키 `采购中心/组合包`와 하나씩 맞춰봤어요. 판매 중인 패키지는 전부 일치했어요(2026-12-10).
  - **月卡 (¥30):**
    - 즉시 오리지늄 6개
    - 30일 동안 매일 합성옥 200 + 应急理智加强剂 1개
    - 应急理智加强剂는 이성 80 회복, PRTS 아이템 페이지 기준이에요.
    - 게임 화면 문구도 같아요.
  - **新人适应补给包(2026) (¥6):**
    - 오리지늄 1, 합성옥 600+200, 중급작전기록 20, 고급 재료 수령권 5, 스킬개론 3권 10, 용문폐 10만, 칩 각인기 1
    - 2026-05-01 이후 가입 계정은 가입 14일 안에 구매할 수 있어요.
  - **新人组合包(2023) (¥6):** 헤드헌팅 허가증 1, 용문폐 1만, 기초작전기록 20, 桃金娘의 신물, 资质凭证 30
    - 资质凭证 30은 게임 화면 기준으로 추가했어요.
  - **月夜梦城资金箱 (¥45):** 오리지늄 13 + 용문폐 30만
    - 이벤트 한정이라 PRTS 목록에는 없어요.
    - 게임 상점 `干员培训` 탭에서 확인했어요.
    - 한국 서버 이름이 확인되기 전까지 `달밤의 꿈도시 자금 상자`로 표시하고 원문을 병기해요.
- **yituliu의 가짜 항목**
  - `45/68/98元龙门币礼包`(종료일 2100년)은 이벤트 자금 상자의 템플릿이에요. 실제 상품이 아니라서 숨겨요.
- **직군 칩 패키지(¥30)**
  - 8개 직군이 돌아가며 한 번에 하나씩 팔려요. 2026-12-10에는 术师였어요.
  - yituliu의 직군별 상시 데이터는 구성 확인용이에요. 중국 서버 판매 일정이 확인된 직군만 한정 탭에 표시해요.
- **월간 구매 제한**
  - 게임 화면 기준: 每月芯片自选 매달 2회, 每月资金 / 每月作战记录 / 每月材料自选 매달 3회
  - PRTS 기준: 每月寻访 매달 1회

## 6. 오리지늄 가격

| ¥ | 일반 | 첫 구매(双倍) |
|---|---|---|
| 6 | 1 | 1+2 = 3 |
| 30 | 7 | 6+6 = 12 |
| 98 | 24 | 20+20 = 40 |
| 198 | 50 | 40+40 = 80 |
| 328 | 90 | 66+66 = 132 |
| 648 | 185 | 130+130 = 260 |

첫 구매 수량은 게임 `源石交易所` 화면 기준이에요.

## 7. 효율 계산

- **1뽑 = 합성옥 600 = 헤드헌팅 허가증 1장.** 오리지늄 1개 = 합성옥 180 = 0.3뽑이에요.
  - 커널(中坚) 헤드헌팅 허가증은 1뽑에서 제외해요(사용자 결정, 2026-12-12).
- **1뽑 가격 = 원화 가격 ÷ 뽑 수.** 실제 뽑기 재화만 세요. 재료는 넣지 않아요.
- **기준은 1트럭**(¥648, 185개 = 55.5뽑)이에요.
- **재료 포함 효율 %**
  - 받는 것 전체 가치 ÷ 가격을 1트럭 대비 %로 나타내요. 1트럭과 같으면 화면에는 차이 0%로 표시해요.
  - 재료 가치는 yituliu의 이성 가치를 써요. 오리지늄 1개 = 이성 135로 환산해요.
- **한국 커뮤니티 관행**
  - "1뽑당 X원"이나 "재화 1개당 X원"이 제일 흔해요.
  - 재료는 보통 덤으로 보고 따로 언급해요.
  - 재료까지 환산하는 방식(니케 GEV 등)은 고인물용이고, 항상 "환산"이라고 붙여 써요.

## 8. 요율 검증 기준

- **유니온페이 3% 면제 기간**
  - 이 문서의 출처(유니온페이 인터내셔널, NH농협)는 2026-12-31까지예요.
  - 신한 공지는 2026-07-10 종료예요.
  - 카드사별 프로모션 기간이 다른 것으로 보여요. 그래서 사이트는 "면제 적용 / 미적용"을 사용자가 고르게 바뀌었어요.
- **신용·체크카드 환율 (전신환매도율)**
  - 카드 수수료와 환율 차이를 분리해 대조했습니다. 신용·체크카드 계산에서는 환율 차이를 약 1%로 가정합니다. 실제 청구액은 달라질 수 있습니다.
- **페이팔 환전 수수료**
  - 사이트는 공식 수수료 1%를 써요.
  - 비리비리에서 TWD·HKD를 선택한 경우, 페이팔 결제창의 USD 기본값과 결제 전 통화 변경 방법을 함께 안내해요. TWD 결제창의 ‘사용 가능한 통화 옵션’을 열면 ‘통화 옵션’에서 USD가 선택되어 있어요. 결제할 때마다 TWD를 선택하고 ‘TWD 사용’을 눌러요. 선택 화면에는 ‘카드 발급기관의 환율이 적용됩니다.’라고 표시돼요. 카드에 따라 선택이 제한될 수 있어요. [페이팔 통화 선택 안내](https://www.paypal.com/kr/cshelp/article/다른-통화로-결제대금을-보내려면-어떻게-해야-하나요-help108?locale.x=ko_KR)

## 9. UI 원칙 (사용자 피드백 정리)

- 처음 보는 사람도 한눈에 알아봐야 해요. 스크롤과 탭은 최소로 줄여요.
- 토스 스타일을 따라요.
  - 한 줄에 중요한 숫자는 하나만 둬요.
  - 중요도는 글자 크기, 굵기, 회색으로만 구분해요.
  - 색은 의미가 있을 때만 써요. 1트럭 대비 이득은 빨강, 손해는 파랑이에요.
  - **딱지·배지·홈쇼핑식 강조는 금지예요.** ("최저", "공짜", "N배", "% 쌈" 같은 것)
- 설명문은 최소로 줄이고, 같은 내용을 반복하지 않아요. 문장 대신 기준 숫자 한 줄을 둬요. 예: `1트럭 기준 1뽑 2,150원`
- 옆에 둘 수 있으면 줄을 나누지 않아요. 메모는 `중국어 이름 · 가격 · 매달 3회`처럼 한 줄로 써요.
- 마음에 안 든다는 말은 **문구나 표현을 고치라는 뜻**이에요. 기능을 통째로 지우지 않아요.
- 탭은 고른 것만 보여줘요. 1회·복귀 패키지는 기본 목록에 섞지 않아요.
- 설정 창에는 지금 고른 통화와 카드에 필요한 항목만 보여줘요.
  - 직접 입력: 수수료 칸과 결제 내역 계산만 보여요.
  - CNY: 알리페이 항목만 보여요.
  - TWD·HKD·USD: 페이팔 항목만 보여요.
- 폰에서 뒤로가기를 누르면 설정 창만 닫혀요.
- 근거 없이 자기 기준을 만들지 않아요. 돈과 관련된 건 조사하고 여러 출처를 비교해요.


## 2026-12-13 가치표 검증

- [중국 서버 아이템](https://github.com/Kengxxiao/ArknightsGameData/blob/master/zh_CN/gamedata/excel/item_table.json)과 [한국 서버 이름](https://github.com/Kengxxiao/ArknightsGameData_YoStar/blob/main/ko_KR/gamedata/excel/item_table.json)을 대조했다. 한국어 데이터에 없는 액화 고에너지 기체, 액화 에테르 응집체, 전극 유닛, 집속 동력 유닛, 희귀 재료 수령권은 임시 번역이다.
- [고급](https://prts.wiki/w/高级材料提货券)·[특급](https://prts.wiki/w/特级材料提货券)·[희귀](https://prts.wiki/w/稀有材料提货券) 수령권은 각각 T3·T4·T5 한 개에 해당한다. 등급별 목록은 중국 서버의 정예 재료 분류이며 개별 기간제 수령권의 선택 화면과 다를 수 있다.
- [칩셋 각인기](https://prts.wiki/w/登临意/活动公告)는 한 직군의 칩셋 8개와 칩 5개, [칩 각인기](https://prts.wiki/w/七周年庆典/活动公告)는 칩 5개다.
- [정예화권](https://ak.hypergryph.com/news/5101.html), [특훈 장치](https://arknights.wiki.gg/wiki/Training_Apparatus), [스킬 컬렉션](https://prts.wiki/w/高级资深干员技巧集)을 구분한다. 작전기록 경험치 1을 용문폐 1로 환산하는 것은 이 계산기의 비교 기준이다.
- [스킨 가격](https://arknights.wiki.gg/wiki/Shop#Outfit)은 대표 구성을 표시한다. Live 2D는 로비 일러스트의 움직임을 가리키는 통칭이다.
- [一图流 패키지 자료](https://backend.yituliu.cn/item/v5/store/pack)에서 판매가 끝난 상품은 과거 패키지 탭에서만 확인한다.


## 2026-12-13 상점 이름과 가격 이력

- [중국 서버](https://github.com/Kengxxiao/ArknightsGameData/blob/master/zh_CN/gamedata/excel/shop_client_table.json)와 [한국 서버](https://github.com/Kengxxiao/ArknightsGameData_YoStar/blob/main/ko_KR/gamedata/excel/shop_client_table.json)의 `shopGPDataDict`에서 같은 상품 ID의 표시명을 대조했다. 특정 서비스 연차가 명시된 한국 전용 명칭은 일괄 적용하지 않았다. 168개 이름을 대조해 130개를 한국 서버 표기로 수정했다. 한국어 이름을 확인하지 못한 상품은 유사 상품의 어휘를 따른 임시 번역이다.
- [중국 공식 12월 공지](https://ak.hypergryph.com/news/4913)와 상점 `normalGiftParam`에 따라 12월 2일 12시부터 16일 03시 59분까지(중국 시각) 术师芯片礼包 ¥30, 月夜梦城资金箱 ¥45 각 1회. 일정이 끝나면 jsDelivr에서 중국 상점 데이터를 조회해 다음 직군을 확인한다. 일정을 확인할 수 없으면 상시 칩 자료를 판매 목록에 노출하지 않는다.
- [희귀 재료 수령권 아이콘](https://github.com/yuanyan3060/ArknightsGameResource/blob/main/item/precious_material_issue_voucher.png)은 중국 아이템 데이터의 `precious_material_voucher_perm`에 연결된 그림이다.
- [페이팔 결제 검토 화면](https://www.paypal.com/kr/cshelp/article/다른-통화로-결제대금을-보내려면-어떻게-해야-하나요-help108?locale.x=ko_KR)에서 통화 옵션이 제공될 때만 변경할 수 있다. 계산기의 청구 통화 선택은 이 브라우저의 계산 가정만 바꾸며 페이팔 계정 설정과 연결되지 않는다.


## 2026-12-13 과거 패키지

- [一图流](https://ark.yituliu.cn/material/pack)의 연도·가격·유형 분류를 참고했다. 이벤트별 표에는 중국 서버 판매 시작일을 쓰며, 구성별 표에서는 같은 가격과 구성품·수량을 한 줄로 묶는다. 신입·복귀 구성은 해당 필터에서만 비교한다. 금액은 현재 환율과 수수료로 다시 계산하며 1뽑 가격에서 커널과 재료는 제외한다.
- [중국 활동 데이터](https://github.com/Kengxxiao/ArknightsGameData/blob/master/zh_CN/gamedata/excel/activity_table.json)와 [한국 활동 데이터](https://github.com/ArknightsAssets/ArknightsGamedata/blob/master/kr/gamedata/excel/activity_table.json)의 활동 ID를 대조했다. 예를 들어 중국 서버 2024년 8월 1일 행사는 act35side, 태양을 뿌리쳐라다. 같은 날 시작한 행사명은 시기 식별용이며 모든 상품이 그 행사 전용이라는 의미는 아니다. 한국 명칭을 확인하지 못한 경우 커뮤니티 표기나 임시 번역을 사용하고 검색어에 원문을 보존한다.
- [한국 상점 자료](https://github.com/ArknightsAssets/ArknightsGamedata/blob/master/kr/gamedata/excel/shop_client_table.json)로 과거 패키지명을 보완했다. 테스트용·구성 누락 자료를 제외하고, 종료일이 잘못된 자료는 중국 상점에서 시작일과 이름, 가격이 확인된 항목만 복구했다. 기록은 원본 공개 자료의 수록 범위에 한정된다.


## 2026-12-13 행사명과 동일 구성 확인

- [중국 행사 연표](https://prts.wiki/w/活动一览)와 공식 공지에서 협업·위기 협약·시즌 판매 기록을 추가 대조했다. [중국 국가도서관](https://ak.hypergryph.com/news/1454), [마이 리틀 포니](https://ak.hypergryph.com/news/7363), [위기 협약 #5](https://ak.hypergryph.com/news/2816.html) 등의 판매일을 확인했다.
- [우정은 마법](https://m.inven.co.kr/board/party/6553/705), [적묵 작전](https://www.inven.co.kr/board/party/6553/695), [시간이여, 앞으로!](https://d4y-br34k.tistory.com/365), [물 위를 걷는 달](https://www.youtube.com/watch?v=4CLE6T4PxMs)을 참고했다. 한국 서버 정식 명칭이 확인되지 않은 항목에는 임시 번역도 있다. 같은 날 별개 행사가 겹친 경우 대표 명칭을 사용한다.
- i/events의 축소 이미지는 [PRTS 행사 연표](https://prts.wiki/w/活动一览)에 수록된 명일방주 공지 이미지와 [춘절](https://prts.wiki/w/洪炉示岁), [여명의 전주곡](https://prts.wiki/w/明日方舟：黎明前奏), [음악회 패키지](https://ak.hypergryph.com/news/7397.html), [프로필 아이콘](https://prts.wiki/w/个人头像一览), [만우절 패키지](https://prts.wiki/w/愚人节活动/2026)에서 가져왔다. 동일 행사의 추가 판매는 대표 이미지를 공유한다. 개별 소품은 [게임 리소스](https://github.com/yuanyan3060/ArknightsGameResource) 또는 종류별 기호를 사용한다. 게임 이미지 권리는 각 권리자에게 있다.
- 한정 패키지 상세의 비교는 판매가와 모든 구성품 이름·수량이 일치할 때만 표시한다. [이번 행사](https://ak.hypergryph.com/news/4913), [2026년 감사 축제](https://ak.hypergryph.com/news/0787.html), [2024년 감사 축제](https://ak.hypergryph.com/news/7306)에서 해당 구성품을 대조했다. 현재 판매가와 과거 가격은 一图流 기록을 사용한다.

## 2026-12-16 중섭 복각과 픽업

- [중국 공식 공지와 배너](https://ak.hypergryph.com/news/4912.html)에 따라 한국 시간으로 12월 16일 05시부터 26일 05시 직전까지 ‘허락받지 못한 땅’ 복각 스테이지를 표시한다. 교환소는 30일 05시까지 열린다. ‘진실 너머 600미터’ 픽업은 16일 17시부터 30일 05시 직전까지다. [이전 행사](https://ak.hypergryph.com/news/4913)의 교환 기간은 스테이지 기간에서 제외했다.
- [표준](https://www.taptap.cn/moment/877199156039387842)과 [커널](https://www.taptap.cn/moment/879833982303207618) 명단은 공지와 [PRTS 배너](https://prts.wiki/w/卡池一览)를 대조했다. 한국어 이름은 [한국 서버 데이터](https://github.com/ArknightsAssets/ArknightsGamedata/tree/master/kr/gamedata/excel)를 우선했고, [재신타](https://www.namu.moe/w/재신타)는 한국어 커뮤니티 표기다.
- 다음 일정은 [중섭 데이터](https://github.com/Kengxxiao/ArknightsGameData/tree/master/zh_CN/gamedata/excel)의 activity_table과 gacha_table, 공식 공지를 대조해 catalog.js의 EVENT_WINDOWS와 PICKUPS에 추가한다. +08:00으로 시작과 종료 경계를 기록하며 게임 데이터의 마지막 초에는 1초를 더한다. 화면은 등록된 일정만 자동 전환한다.

## 로도스 테마

- [로비 주간·야간 테마](https://prts.wiki/w/界面主题一览)와 [상점 화면](https://arknights.wiki.gg/wiki/Store)을 참고했다. 기본 테마에서는 로도스 테마의 배경과 상품 이미지를 불러오지 않는다.
- [로비 배경](https://arknights.wiki.gg/wiki/Home_Screen/Background)의 Vision·Nighttime, [아미야 기본 일러스트](https://prts.wiki/w/阿米娅), [중섭 오리지늄 상점](https://github.com/ArknightsAssets/ArknightsAssets/tree/cn/assets/torappu/dynamicassets/arts/shop/cash_hub)의 diamond_back 이미지를 WebP로 변환했다. 상점 원본의 번호는 보너스 전 수량이며, 계산기에는 해당 가격대의 실제 지급 수량을 표시한다. 명일방주 이미지의 권리는 Hypergryph 등 각 권리자에게 있다.
- [PRTS 구매센터](https://prts.wiki/w/采购中心/组合包)의 월간·신입·복귀 상품 그림을 중섭 원문으로 연결했다. 스타터 적응 패키지는 용문폐 10만과 합성옥 800개를 지급하는 2026년판이다. 상품과 연결된 이미지가 없으면 제목과 중섭 원문만 표시한다.
- [PRTS의 서체 가이드](https://mooncellwiki.github.io/prts-design/foundations/typography)를 참고해 숫자·통화 코드에는 Chakra Petch, 한글 제목에는 Noto Sans KR을 적용했다. 게임 전용 글꼴을 추출하지 않았다. 출처와 라이선스는 [글꼴 안내](vendor/NOTICE.md)에 있다.

### 상점 수량과 메뉴 그림

- [중섭 상점 수량표](https://prts.wiki/w/采购中心#源石交易所)와 [상점 표시 이미지](https://github.com/ArknightsAssets/ArknightsAssets/tree/cn/assets/torappu/dynamicassets/arts/shop/cash_hub)를 대조했다. `diamond_back`의 숫자는 기본 수량, `diamond`의 숫자는 총 지급량이다. 초회는 일반 추가분을 대체한다. ¥6은 1+2개, ¥648은 일반 130+55개와 초회 130+130개다. 목록과 장바구니는 같은 수량표를 쓴다.
- [로도스 주간 로비 메뉴](https://github.com/ArknightsAssets/ArknightsAssets/tree/cn/assets/torappu/dynamicassets/arts/ui/hometheme/%5Buc%5Dtm_rhodes_day)의 로고와 단말·창고·기록·임무 버튼을 사용한다. 버튼 안 문양만 보이도록 CSS로 표시 영역을 지정했다.
- [중섭 오퍼레이터 초상화](https://github.com/yuanyan3060/ArknightsGameResource/tree/main/avatar)는 캐릭터 데이터의 식별자에 맞춰 연결했다. 12월 16일자 [복각 공지](https://ak.hypergryph.com/news/4912.html)의 娜斯提·响石·嘉辛塔는 내스티·케언·재신타에 해당한다. 새 일정에 초상화가 없으면 이름을 표시한다. 배너와 초상화는 해당 픽업의 종료 시각에 함께 사라진다.

## 2026-12-17 표준 헤드헌팅

- [중국 서버 공지](https://www.taptap.cn/moment/881972400642590155) 기준 표준 픽업은 아스카론·비나 빅토리아와 칸타빌레·파이어휘슬·루나컵이다. 중국 시간 12월 17일 04:00부터 31일 03:59까지이며 한국 시간 31일 05:00에 내린다.
- [PRTS 배너](https://prts.wiki/w/卡池一览)와 초상화를 사이트에 포함했다. 등록한 시작·종료 시각에 맞춰 픽업을 표시하고 내린다.


## 로도스 테마 미리보기 자료

- 명일방주 이미지 및 스킨 미리보기 영상의 권리는 Hypergryph 등 각 권리자에게 있다. 팬 제작 비상업용 계산기에 표시하며, 본 프로젝트는 공식 서비스가 아니다. 포함된 영상은 무음 WebM 6종이다.

- 도움말의 상점 캡처 예시는 중국 서버 구매센터의 상품 상세 화면(新人同调补给包, ¥18) 중 상품명·가격·구성품만 보이는 영역을 사용했다. 계정 보유 재화가 표시된 외부 영역은 제외했다.

- 초기 로비용 무음 2080×1664·30fps 미리보기 6종을 복구했다. 원본 스파인 파일과 오디오 트랙은 포함하지 않으며, 로비에서 선택된 어시스턴트의 모션만 불러온다.
