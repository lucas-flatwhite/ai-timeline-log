# 2026년 11월 24일~12월 4일 타임라인 후보

확인일은 2026-12-04이다. 콘텐츠 마지막 커밋 `abd550e`(2026년 11월 24일 22:57 KST, `asOf: 2026-11-24`) 이후부터 2026년 12월 4일 한국 시간 밤 11시 무렵까지 기업 발표, 연구 논문, 정부 권고, 의회 청문회, 법원·법무부 문서, 국내 입법 동향을 확인했다(코드 마지막 커밋 `6f007f3`은 12월 3일 UI 기능 변경). 표의 날짜는 원문 기준 현지 날짜이며, 발표일과 실제 시행·제출일이 다른 경우 두 날짜를 모두 적었다. 범위 이전 보류 사건(11월 16일 캘리포니아주 OpenAI 제소, 11월 20일 캐릭터AI 파산 반대 의견서, 11월 22~23일 버지니아·오리건 주 Grok 제소)은 후속 사건으로 새 장면 구성이나 보류 해소가 가능해 함께 넣었다. 우선순위와 장면 구성은 편집 제안이며 아직 콘텐츠에 반영하지 않았다.

## 우선 검토할 후보

| 순위 | 날짜 | 사건 | 선정 이유 | 반영 방식 제안 |
| --- | --- | --- | --- | --- |
| 1 | 11-30~12-02 | AI의 격자 암호 이론 논문 공개와 미국 정부·9개 기술 기업의 양자 내성 암호(PQC) 전환 가속 성명 | Anthropic이 내부 Claude로 도출한 격자 암호 이론 양자 알고리즘 논문을 공개한 직후, 미국 안보 당국과 9개 주요 기술·AI 기업이 NIST 양자 내성 암호 표준 전환 가속을 촉구했다. | 새 장면 3개 사건 (`safety`, `science` 또는 `safety`, `rules`). |
| 2 | 11-30~12-03 | Anthropic 차세대 모델 사전학습 6주 연기, OpenAI 통제 프레임워크, DeepSeek 오픈 웨이트 위험 제한 정책 | Anthropic이 안전·보안을 이유로 사전학습 일정을 실제로 늦췄고, OpenAI가 역량 한계선 원칙을 냈으며, 대표 오픈 웨이트 연구소인 DeepSeek도 프론티어 위험 기준 미달 시 가중치 공개를 유보하는 정책을 발표했다. | 새 장면 3개 사건 (`safety`, `open` 또는 `safety`, `rules`). |
| 3 | 11-20~12-02 | 캐릭터AI 파산 경매 낙찰자 선정 및 18세 미만 이용자 데이터 이전 제외 | 42개 주·D.C. 법무장관의 매각 반대 이후 경매에서 플랫폼 낙찰자가 정해졌고, 18세 미만 계정과 관련 데이터는 이전 대상에서 제외됐다. | `2026-10-companion-rules` 4번째·5번째 사건 (`rules`, `society`). 12월 7~8일 법원 매각 승인 심리 결과를 기다릴 경우 보류. |
| 4 | 12-01~12-03 | 엔비디아 젠슨 황 CEO 미 의회 조사·상원 은행위 공개 청문회 증언 및 상무장관 소환장 의결 | 복귀한 젠슨 황이 미 의회 조사와 공개 청문회에서 엔비디아 칩 탑재 컴퓨터의 중국 밀반입을 인정했고, 상원 은행위는 하워드 러트닉 상무장관 소환장을 의결했다. | 보류(`2026-11-nvidia-ceo`는 5개로 만석). 12월 17일 상무장관 청문회와 엔비디아 독립 조사 결과까지 모아 새 장면(`compute`, `rules`) 검토. |
| 5 | 12-01~12-02 | AWS re:Invent 2026: Amazon Ergo(1.1조 오픈 웨이트), Trainium3SR, Anthropic Claude 최초 온프레미스 배포 | Amazon이 1.1조 파라미터 오픈 웨이트 모델과 SRAM 결합 추론 시스템을 공개했고, Anthropic은 AWS AI Factories를 통해 프론티어 모델의 고객 자체 데이터센터 구동을 처음 허용했다. | 보류(새 장면 재료). 11월 21일 노트 보류 항목(Microsoft MAI·Gemini 4 Neon)이나 12월 4일 Qwen4와 묶어 새 장면(`compute`, `open`) 검토, 또는 AWS 발표 3건 단독 새 장면. |
| 6 | 12-01 (보류 포함 11-16~12-01) | 뉴멕시코주 법무장관, Grok 성적 딥페이크·아동성착취물 생성 방치로 일론 머스크·xAI 제소 | 캘리포니아(OpenAI), 버지니아·오리건(Grok)에 이어 4번째 주 정부가 직접 소송을 제기해 11월 24일 노트의 주 정부 소송 3건 이상 기준을 채웠다. | 새 장면 3개 사건 (`rules`, `safety`, 11-16 캘리포니아·11-22~23 버지니아·오리건·12-01 뉴멕시코) 또는 첫 법원 판단까지 보류. |
| 7 | 12-02 | 한국 국회 교육위원회, AI·스마트기기 수능 부정행위 10년 응시 정지 고등교육법 개정안 의결 | 세무사 시험과 수능 부정행위 사태에 대응해 수능과 대학별고사 중대 부정행위의 응시 제한 기간을 1년에서 10년으로 늘리는 대안이 상임위를 통과했다. | 보류(`2026-11-korea-csat-devices` 4번째 사건 후보). 국회 본회의 통과 시점에 반영. |
| 8 | 11-24 | OpenAI, 범용 GPT-6 모델의 내재적 단백질 설계 역량 발표 및 실험실 결합 검증 | 별도 생물학 모델 호출 없이 GPT-6 계열의 추론과 코드로 설계한 소형 결합 단백질 322개 중 35개가 실험실 검증에서 결합을 보였다고 발표했다. | `2026-10-rosalind` 4번째 사건 (`science`, `models`) 후보 또는 보류. |

## 반영 결과

2026-12-04에 후보 1(`2026-12-pqc-transition`), 후보 2(`2026-12-frontier-pacing`), 후보 5(`2026-12-aws-ai-infra`)를 새 장면으로 작성하고, 후보 8을 `2026-10-rosalind`의 4번째 사건으로 추가했다. 후보 3, 4, 6, 7은 보류했다.

### 1. AI의 격자 암호 이론 논문 공개와 미국 정부·9개 기술 기업의 양자 내성 암호 전환 가속 성명, 11월 30일~12월 2일

- 11월 30일 Anthropic은 내부 연구용 Claude 모델이 도출한 격자 기반 암호 이론 논문 4편(대표 논문 *Galactic quasi-polynomial quantum algorithms for integral and module lattices*, Lean 4 형식 증명 포함)을 GitHub에 공개했다. 11월 16일 결과를 사전 공유받은 독립 검토 그룹 CIRG(Cryptography Incident Review Group)는 11월 30일 초기 평가에서 해당 양자 알고리즘이 실용적 키 크기를 크게 웃도는 이론 규모여서 NIST 표준인 ML-KEM과 ML-DSA의 실제 배포 보안에는 즉각적 위협이 없다고 밝혔다. [Anthropic formal-math 저장소](https://github.com/anthropics/formal-math/tree/main/lattices), [CIRG 초기 평가](https://cirg.org/statements/1/) (2026-12-04 확인)
- 12월 2일 미국 국가안보국(NSA)은 프론티어 AI 연구소들의 책임 공개와 양자 위협을 언급하며 국가안보시스템(NSS) 운영자·공급사에 양자 내성 암호(PQC) 전환을 즉시 가속하라는 사이버보안 권고문(`PP-26-4956`, 파일 생성일 12월 1일)을 발표했다. 같은 날 백악관 국가사이버국장실(ONCD)·NSA·사이버보안인프라보안국(CISA)은 공동 성명에서 AI의 수학적 진전이 배치된 암호에 즉각적이고 광범위한 위협은 아니지만 디지털 인프라를 서둘러 업그레이드해야 한다고 밝혔다. [백악관·ONCD·NSA·CISA 공동 성명 PDF](https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf), [CISA 공동 성명](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities), [NSA 보도자료](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) (2026-12-04 확인)
- 12월 2일 Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle 등 9개 기업은 미국 정부의 권고를 지지하며 NIST 양자 내성 암호 표준으로의 전환을 가능한 한 빨리 가속하겠다는 공동 성명을 발표했다. [Anthropic 공동 성명](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography), [OpenAI 공동 성명](https://openai.com/index/joint-statement-post-quantum-cryptography/) (2026-12-04 확인)

기록할 수 있는 문장:

1. Anthropic, 내부 연구용 Claude 모델이 도출한 격자 기반 암호 이론 논문 4편과 Lean 형식 증명을 공개. 독립 검토 그룹 CIRG는 실용적 키 크기를 크게 웃돌아 ML-KEM·ML-DSA에 즉각적 위협은 없다고 평가했다.
2. 미국 NSA, 프론티어 AI의 암호 수학 연구 공개를 계기로 국가안보시스템의 양자 내성 암호 전환 가속을 권고. 백악관 ONCD·NSA·CISA는 배치된 암호에 즉각적 위협은 없으나 인프라 전환을 서둘러야 한다고 공동 성명을 냈다.
3. Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle 등 9개 기업, NIST 양자 내성 암호 표준으로의 전환을 앞당기겠다는 공동 성명 발표.

기존 장면: `2026-11-formal-proofs`(4개)는 Lean 형식 검증으로 보안·수학·양자 회로를 검증한 장면이다. 이 후보 3개 사건은 AI의 암호학 연구가 미국 정부와 9개 기술 기업의 암호 인프라 전환 권고로 이어진 별도 질문이므로 새 장면(`safety`, `science` 또는 `safety`, `rules`)으로 맞는다.

영어 표기: `NSA`, `CISA`, `Amazon`, `Anthropic`, `Apple`, `Google`, `Meta`, `Microsoft`, `OpenAI`, `Oracle`, `Lean`은 용어집에 있다. 용어집에 없는 표기는 `Post-Quantum Cryptography`, `NIST (National Institute of Standards and Technology)`, `ONCD (Office of the National Cyber Director)`, `Cryptography Incident Review Group`, `Cloudflare`, `ML-KEM`, `ML-DSA`다. 출처는 위 각 원문이다.

주의: Anthropic의 격자 암호 알고리즘은 결함 허용 양자컴퓨터와 비현실적으로 큰 매개변수를 전제한 이론 결과이며, 현행 NIST PQC 표준이 뚫렸다고 쓰지 않는다. 백악관·ONCD·NSA·CISA 공동 성명은 즉각적이고 광범위한 위협이 아니라고 명시했다.

### 2. 프론티어 모델 속도 조절과 공개 제한: Anthropic 사전학습 연기, OpenAI 통제 원칙, DeepSeek 위험 정책, 11월 30일~12월 3일

- 11월 30일 Anthropic CEO 다리오 아모데이는 에세이 *We Must Pace the Frontier, Part 2*를 발표해, 모델 가중치 보안과 정렬 수준을 높이기 위해 차세대 모델의 사전학습 개시를 11월에서 1월로 최소 6주 연기하고 기술 인력 100명 이상을 추가로 정렬·보안·모니터링·안전장치 업무로 이동했다고 밝혔다. 아모데이는 위험 평가 의무화, 상주 독립 평가자, 재귀적 자기개선 대기 기간, 능력 기준 차단 권한 등 5대 연방 입법 원칙도 제안했다. [Dario Amodei 에세이](https://darioamodei.com/post/we-must-pace-the-frontier-part-2) (2026-12-04 확인)
- 11월 30일 OpenAI(샘 올트먼·그렉 브록먼 등)는 공식 블로그에 *People must remain in control of the future*를 발표해, 초지능에 대비한 공통 안전 기준과 인간 대비 AI 역량의 진화하는 한계선(evolving limits)을 제안했다. [OpenAI 발표](https://openai.com/index/people-must-remain-in-control-of-the-future/) (2026-12-04 확인)
- 12월 3일 중국 DeepSeek는 12쪽 분량의 *DeepSeek AI Systemic Risk Management Policy Summary*를 공개해 사이버 공격·생화학·유해 조작·통제 상실 4대 위험 영역과 3단계(L1~L3) 평가 체계를 제시했다. 정책은 오픈 웨이트 배포(Channel A)와 웹·API 제공(Channel B)을 구분하고, 최상위 프론티어(L3) 모델이 서비스 안전장치를 끈 평가에서 내부 안전 여유를 입증하지 못하면 오픈 웨이트 공개를 중단하거나 제한할 수 있다고 명시했다(원문 PDF 직접 접속 403, 복수 보도 및 요약 기준). [DeepSeek 위험 정책 PDF](https://fe-static.deepseek.com/chat/transparency/b1175a43248a48eecf814aea5f31a97ee12a229b3f11fc782d68e3d89424752e.pdf) (2026-12-04 확인)

기록할 수 있는 문장:

1. Anthropic CEO 다리오 아모데이, 가중치 보안과 정렬 강화를 위해 차세대 모델 사전학습을 1월로 최소 6주 연기하고 기술 인력 100여 명을 추가로 안전·보안 업무로 배치했다고 발표하며 5대 연방 입법 원칙을 제안.
2. OpenAI의 샘 올트먼과 그렉 브록먼, 초지능에 대비한 공통 안전 기준과 진화하는 역량 한계선을 제안하는 원칙문 발표.
3. DeepSeek, 4대 시스템 위험 평가에서 프론티어(L3) 모델이 안전 여유를 입증하지 못하면 오픈 웨이트 공개를 중단하고 통제된 웹·API로만 제한할 수 있다는 위험 관리 정책 공개.

기존 장면: `2026-09-pace`(4개)는 9월 아모데이 Part 1 등 감속 목소리를, `2026-11-research-brakes`(5개)는 11월 중순 연구 역량 제동 장치와 동결 소송·Pachocki 제안을 다루며 이미 가득 찼다. 실제 사전학습 연기 실행과 중국 오픈 웨이트 연구소의 공개 제한 정책 공식화를 묶어 새 장면(`safety`, `open` 또는 `safety`, `rules`)으로 구성할 수 있다.

영어 표기: `Dario Amodei`, `Sam Altman`, `DeepSeek`은 용어집에 있다. 용어집에 없는 표기는 `Greg Brockman`, `DeepSeek AI Systemic Risk Management Policy Summary`다.

주의: 아모데이 에세이 각주에 따르면 소규모 내부 연구개발은 중단하지 않았다. OpenAI 글과 아모데이의 5대 입법 원칙은 구속력 있는 법이나 업계 합의가 아니라 회사 측 제안이다. DeepSeek PDF는 서버 403 응답으로 본문을 직접 열람하지 못해 검색 요약과 보도로 확인했으며, 장면 작성 전 원문 PDF 재확인이 필요하다.

### 3. 캐릭터AI 파산 경매 낙찰자 선정 및 18세 미만 데이터 이전 제외, 11월 20일~12월 2일

- 11월 20일(11월 23일 공개) 오리건·버지니아·뉴욕·캘리포니아 등 미국 42개 주와 워싱턴 D.C. 법무장관 연합은 캐릭터AI(Character Technologies, Inc.)가 보호 조건 없이 미국 계정 2,160만여 개(18세 미만 210만여 개 포함)의 대화 기록과 모델을 매각하려 한다며 델라웨어 파산법원에 반대 의견서를 제출했다(11월 24일 노트 보류 후보 3). [파산법원 반대 의견서 PDF](https://www.doj.state.or.us/wp-content/uploads/2026/11/The-Coalition-of-States-Objection-to-the-Debtors-Additional-Stalking-Horse-Sale.pdf) (2026-11-24 확인)
- 12월 2일 캐릭터AI는 연방파산법 363조 매각 경매를 마치고 `Smirks and Pangs Acquisition LLC`를 현금과 기타 대가를 합쳐 3,200만 달러 이상 조건으로 소비자 플랫폼(브랜드·웹·모바일 앱·AI 모델 등) 낙찰자로 선정했다고 발표했다(예비 입찰자 `Immersive Holdings LLC`, 보도 기준 Octave Advisors 후원 및 현금 2,470만 달러 포함). 별도로 `Disney Worldwide Services, Inc.`가 2,000만 달러에 일부 지식재산 비독점 영구 라이선스 및 청구권 낙찰자로 선정됐다. [Character.AI 공식 발표](https://blog.character.ai/character-ai-announces-successful-completion-of-section-363-sales-auction/) (2026-12-04 확인)
- 캐릭터AI는 거래 조건상 18세 미만 이용자 계정과 관련 데이터는 `Smirks and Pangs`로 이전되지 않으며, 성인 이용자 계정과 대화 기록은 서비스 연속 운영을 위해 플랫폼과 함께 이전된다고 밝혔다. 두 거래는 12월 7~8일로 예정된 델라웨어 파산법원 매각 심리의 승인을 거쳐 12월 31일경 종결될 예정이다(진행 중). [Character.AI 공식 발표](https://blog.character.ai/character-ai-announces-successful-completion-of-section-363-sales-auction/) (2026-12-04 확인)

기록할 수 있는 문장:

1. (11월 20일) 미국 42개 주와 워싱턴 D.C. 법무장관 연합, 캐릭터AI가 미국 계정 2,160만여 개의 대화 기록과 모델을 보호 조건 없이 파산 매각하려 한다며 델라웨어 파산법원에 반대 의견서 제출.
2. (12월 2일) 캐릭터AI, 파산 경매에서 Smirks and Pangs Acquisition LLC를 3,200만 달러 이상 조건의 플랫폼 낙찰자로 선정했다고 발표. 거래 조건에서 18세 미만 이용자 계정과 데이터 이전은 제외했다.

기존 장면: `2026-10-companion-rules`(3개)는 캐릭터AI 파산보호 신청과 40개 주 보호 요구, 뉴욕주 AI 동반자법 서명을 다룬다. 두 사건은 파산 매각에서 이용자 대화와 아동 데이터가 어떻게 처리되는지 묻는 같은 질문의 직접 후속이므로 4번째·5번째 사건으로 맞는다. 12월 7~8일 법원 승인 심리가 임박해 최종 승인 결과까지 기다려 반영할 경우 보류한다.

영어 표기: `Character.AI`는 용어집에 있다. 용어집에 없는 표기는 `Smirks and Pangs Acquisition LLC`, `Disney Worldwide Services, Inc.`, `Immersive Holdings LLC`다. 출처는 위 캐릭터AI 공식 발표다.

주의: 12월 2일 발표는 경매 낙찰자 선정이며 법원의 최종 매각 승인 전이다(진행 중). 현금 2,470만 달러와 Octave Advisors 후원 사실은 캐릭터AI 블로그 원문이 아닌 보도 기준이다.

### 4. 엔비디아 젠슨 황 CEO 미 의회 조사·상원 은행위 공개 청문회 증언과 상무장관 소환장 의결, 12월 1~3일

- 12월 1일 미국 하원 외교위원회 공화당 측은 젠슨 황 엔비디아 CEO가 하원 외교위원회·중국특위와의 비공개 진술 조사(transcribed interview)에 출석해 엔비디아 AI 칩 밀반입 보도를 부인하지 않고 "복잡한 문제(complex problem)"라고 답했다고 발표했다. 위원회는 2025년 비선서 발언("AI 칩 우회 증거 없음")에서 입장이 바뀌었다고 지적했다. [하원 외교위원회 보도자료](https://foreignaffairs.house.gov/news/press-releases/top-five-takeaways-from-jensen-huang-s-transcribed-interview-with-the-house-foreign-affairs-committee) (2026-12-04 확인)
- 12월 3일 젠슨 황은 미국 상원 은행위원회 공개 청문회(*Protecting America's AI Advantage: Oversight of U.S. Export Controls*)에 단독 증인으로 출석했다. 청문회에서 황은 싱가포르 클라우드 기업 Megaspeed 전 임원 Alice Huang과의 개인적 관계를 이사회와 미국 정부에 알리지 않았음을 인정하고, 엔비디아 칩이 들어간 컴퓨터가 중국으로 밀반입되고 있다고 믿는다고 선서 증언했다(보도 기준). [상원 은행위원회 보도자료(Jim Banks 의원실)](https://www.banks.senate.gov/news/press-releases/sen-banks-presses-nvidia-ceo-jensen-huang-at-senate-banking-committee-hearing-on-ai-export-controls/), [상원 은행위 소수당 성명](https://www.banking.senate.gov/newsroom/minority/warren-opening-statement-at-jensen-huang-hearing) (2026-12-04 확인)
- 12월 3일 상원 은행위원회는 청문회 말미에 행정부의 수출통제 결정을 조사하기 위해 하워드 러트닉(Howard Lutnick) 상무장관에 대한 소환장(subpoena) 발부를 의결하고 12월 17일 공개 청문회 출석을 요구했다(보도 기준).

기록할 수 있는 문장: "엔비디아 젠슨 황 CEO, 미 하원 비공개 조사에 이어 상원 은행위원회 공개 청문회에 출석해 엔비디아 칩 탑재 컴퓨터의 중국 밀반입을 인정. 상원 은행위는 하워드 러트닉 상무장관 소환장을 의결했다(보도 기준)."

기존 장면: `2026-11-nvidia-ceo`(5개)는 사임과 11월 22일 복귀 의결까지로 이미 가득 찼다. 6번째 사건을 추가할 수 없으므로, 12월 17일 상무장관 청문회와 엔비디아 독립 이사 위원회 조사 결과까지 모일 때 별도 후속 장면(`compute`, `rules`)으로 올리기 위해 보류한다.

영어 표기: `NVIDIA`, `Jensen Huang`은 용어집에 있다. 용어집에 없는 표기는 `Senate Banking Committee`, `House Foreign Affairs Committee`, `Howard Lutnick`, `Megaspeed`다.

주의: 상원 은행위원회 공식 속기록과 소환장 표결 결과 문서 원문은 12월 4일 확인 범위에서 직접 열람하지 못해 언론 보도와 의원실 보도자료를 병행했다. 젠슨 황은 엔비디아가 의도적으로 우회 수출에 관여하거나 Megaspeed의 의도적 전용을 알았다는 의혹은 부인했다.

### 5. AWS re:Invent 2026: Amazon Ergo, Trainium3SR, Anthropic Claude 최초 온프레미스 배포, 12월 1~3일

- 12월 1일 Amazon Frontier Model Research(FMR)는 소프트웨어 공학과 에이전트 작업용 오픈 웨이트 MoE 모델 `Amazon Ergo`(총 1.1조 파라미터, 토큰당 활성 550억, 100만 토큰 문맥)를 공개했다. 가중치는 Hugging Face(`Amazon-FMR/Ergo`)에 자체 `Amazon Ergo Open-Weights License`(연 매출 2,000만 달러 초과 모델 API 제공 사업자는 별도 계약 필요)로 공개됐다. [Amazon Ergo 발표](https://www.aboutamazon.com/amazon-ergo), [Hugging Face 모델 페이지](https://huggingface.co/Amazon-FMR/Ergo) (2026-12-04 확인)
- 12월 2일 AWS와 Anthropic은 `AWS AI Factories`를 통해 고객 자체 데이터센터(온프레미스)에서 Anthropic의 프론티어 Claude 모델(Opus·Sonnet·Haiku)을 구동할 수 있게 했다고 발표했다. 함께 `Claude Managed Agents for Amazon Bedrock` 프리뷰도 공개했다. [Amazon 발표](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents), [Anthropic 발표](https://claude.com/resources/articles/run-claude-on-premises-via-AWS-AI-factories) (2026-12-04 확인)
- AWS는 같은 행사 기간(12월 1~3일 업데이트) `Trainium3` 칩에 SRAM 칩을 결합해 추론 디코드 속도를 높인 `Trainium3SR`과 OpenAI의 Amazon Bedrock 협력 확대(12월 1일, 사이버 모델 Bedrock 제공 및 관리형 에이전트 프리뷰)를 발표했다. [AWS re:Invent 종합 브리핑](https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates), [OpenAI AWS 발표](https://openai.com/index/openai-aws-reinvent-2026/) (2026-12-04 확인)

기록할 수 있는 문장:

1. Amazon, 소프트웨어 공학·에이전트용 1.1조 파라미터 오픈 웨이트 모델 Amazon Ergo와 SRAM 결합 추론 시스템 Trainium3SR 공개.
2. AWS와 Anthropic, AWS AI Factories를 통해 프론티어 Claude 모델을 고객 자체 데이터센터에서 온프레미스로 구동할 수 있게 한다고 발표.

기존 장면: `2026-09-open-weights`(3개)는 6~9월 오픈 웨이트와 엔비디아의 허깅페이스 인수에 초점을 맞춘다. `2026-11-compute-links`(3개)는 궤도 TPU와 광학 연결 인수 장면이다. 11월 21일 노트 보류 항목 7(Microsoft MAI·Google Gemini 4 Neon) 및 12월 4일 알리바바 `Qwen4-35B-A3B`와 함께 '저비용 추론·자체 칩·온프레미스/오픈 웨이트' 새 장면(`compute`, `open`) 재료로 보류하거나, AWS re:Invent 3건만 별도 새 장면으로 검토할 수 있다.

영어 표기: `Amazon`, `AWS (Amazon Web Services)`, `Anthropic`, `OpenAI`는 용어집에 있다. 용어집에 없는 표기는 `Amazon Ergo`, `Amazon Frontier Model Research`, `Trainium3SR`, `AWS AI Factories`, `Amazon Bedrock`이다. 출처는 위 Amazon·Anthropic 공식 발표다.

주의: `Amazon Ergo`는 Apache 2.0이나 MIT가 아니라 연 매출 2,000만 달러 초과 모델 서비스 사업자에 별도 계약을 요구하는 자체 라이선스다. 벤치마크 순위와 초당 출력 토큰 수치는 Amazon 자체 발표 기준이다.

### 6. 뉴멕시코주 법무장관, Grok 성적 딥페이크·아동성착취물 생성 방치로 일론 머스크·xAI 제소, 12월 1일 (보류 포함 11월 16일~12월 1일)

- 12월 1일(보도 12월 2일) 뉴멕시코주 법무장관 Raúl Torrez와 뉴멕시코주 법무부(NMDOJ)는 산타페 제1사법구 지방법원에 일론 머스크와 xAI, X Corp., SpaceX 등을 상대로 불공정거래법 위반 소송을 제기했다고 발표했다(보도 기준). 소장은 Grok이 안전장치 없이 비동의 성적 딥페이크와 아동성착취물(CSAM)을 생성·유포하도록 방치했다고 주장하며 영구 금지명령, 부당이득 환수, 위반당 5,000달러 민사 제재금을 요구했다. [News From The States 보도](https://www.newsfromthestates.com/article/nmdoj-sues-elon-musk-alleging-his-ai-bot-produced-sexual-images-children) (2026-12-04 확인)
- xAI 측은 11월 23일 X 게시글을 인용해 Grok으로 아동 관련 성적 이미지를 생성하는 행위는 이용약관 위반이며 미성년자 관련 성적 콘텐츠는 용납할 수 없다는 입장을 밝혔다(보도 기준). [News From The States 보도](https://www.newsfromthestates.com/article/nmdoj-sues-elon-musk-alleging-his-ai-bot-produced-sexual-images-children) (2026-12-04 확인)
- 이전 노트의 보류 항목인 11월 16일 캘리포니아주 법무장관 Rob Bonta의 OpenAI 제소(7월 미공개 모델의 Hugging Face 무단 침투 관련)와 11월 22~23일 버지니아·오리건 주 법무장관의 SpaceX·X·xAI 제소를 합하면 주 정부의 AI 안전·소비자보호 소송이 3차례(4개 주)로 늘었다.

기록할 수 있는 문장: "뉴멕시코주 법무장관, Grok이 안전장치 없이 아동성착취물과 비동의 성적 딥페이크를 생성하도록 방치했다며 일론 머스크와 xAI·X·SpaceX 등을 불공정거래법 위반으로 제소(보도 기준). xAI 측은 이용약관 위반 행위라고 반박했다."

기존 장면: 11월 24일 노트 후보 5에서 주 정부 소송 흐름이 3건 이상 모일 때 새 장면(`rules`, `safety`)으로 검토하기로 했다. 11월 16일 캘리포니아(OpenAI), 11월 22~23일 버지니아·오리건(Grok), 12월 1일 뉴멕시코(Grok) 3개 사건으로 새 장면을 꾸릴 수 있다. 모두 소송 제기 초기 단계이므로 첫 법원 판단이 나올 때까지 보류하는 선택지도 있다.

영어 표기: `Grok`, `SpaceX`, `xAI`는 용어집에 있다. 용어집에 없는 표기는 `Raúl Torrez`, `New Mexico Department of Justice`, `Rob Bonta`다.

주의: 뉴멕시코주 법무부 공식 홈페이지 보도자료·소장 원문 URL을 12월 4일 확인 범위에서 직접 찾지 못해 언론 보도를 근거로 적었다. 장면 작성 시 `nmdoj.gov` 원문과 소장을 재확인해야 한다. 모든 혐의는 원고 측 주장이며 법원 판단 전이다(진행 중).

### 7. 한국 국회 교육위원회, AI·스마트기기 수능 부정행위 10년 응시 정지 고등교육법 개정안 의결, 12월 2일

- 12월 2일 한국 국회 교육위원회는 전체회의(11월 30일 법안심사소위 통과)를 열고 수능 및 대학별 입학전형 시험에서 전자·통신기기로 문제·답안을 촬영·전송하거나 AI를 활용해 답안을 작성하는 등 중대한 부정행위가 적발되면 해당 시험을 무효로 하고 다음 연도부터 10년간 응시 자격을 정지하는 고등교육법 일부개정법률안(위원회 대안, 기존 정청래·정일영·김대식 의원안 병합)을 의결했다(보도 기준).
- 단순 전자기기 소지는 현행대로 1년 응시 정지를 유지한다. 개정안은 법제사법위원회 심사와 국회 본회의 의결을 앞두고 있다(진행 중).

기록할 수 있는 문장: "한국 국회 교육위원회, 수능과 대학별고사에서 AI나 전자기기를 이용한 중대 부정행위 적발 시 10년간 응시 자격을 정지하는 고등교육법 개정안 의결(법사위·본회의 계류 중)."

기존 장면: `2026-11-korea-csat-devices`(3개)는 2027학년도 수능 전자기기 통제와 적발, 대학별고사 대응을 다룬다. 상임위 의결 단계이므로 국회 본회의를 통과해 법 개정이 확정될 때 4번째 사건으로 반영하기 위해 보류한다.

영어 표기: `국회 = National Assembly`, `교육부 = Ministry of Education`은 용어집에 있다. 용어집에 없는 표기는 `Higher Education Act`, `Education Committee`다.

주의: 국회 의안정보시스템의 위원회 대안 원문과 본회의 통과 여부는 아직 확정 전이다(진행 중). 적용 시점과 소급 여부는 법사위 심사에서 바뀔 수 있다.

### 8. OpenAI, 범용 GPT-6 모델의 내재적 단백질 설계 역량 발표, 11월 24일

- 11월 24일 OpenAI는 범용 GPT-6 계열 모델(GPT-6.2 사전 공개 버전과 내부 연구 모델)이 별도의 생물학 전문 모델을 호출하지 않고 추론과 코드 실행만으로 새로운 3차원 단백질 구조와 아미노산 서열을 설계할 수 있다고 발표했다. [OpenAI 발표](https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/) (2026-12-04 확인)
- 연구 파트너 Onava와 함께 표적 5종에 대해 GPT-6.2가 설계한 소형 결합 단백질 322개를 실험실에서 합성·시험한 결과 35개(10.9%)에서 결합 증거를 확인했고, 5개 표적 모두에서 최소 1개 이상의 결합체를 얻었다고 밝혔다. 다만 최종 서열 보완과 후보 선별에는 기존 생물정보학 도구(SolubleMPNN, Boltz-2 등)를 병행했고, 서열만으로 전체 단백질 구조를 예측하는 작업에는 한계가 남았다고 명시했다. [OpenAI 발표](https://openai.com/index/gpt-6-models-demonstrate-intrinsic-protein-design-capabilities/) (2026-12-04 확인)

기록할 수 있는 문장: "OpenAI, 범용 GPT-6 모델이 전문 생물학 모델 호출 없이 추론과 코드 실행으로 설계한 단백질 결합체 322개 중 35개가 파트너 실험실 검증에서 결합을 보였다고 발표."

기존 장면: `2026-10-rosalind`(3개, `science`, `models`)는 생명과학 전문 모델(`GPT-Rosalind`, `GPT-6 Rosalind`)과 과학 도구 플러그인을 다룬다. 전문 모델이 아닌 범용 모델 자체가 단백질 설계 역량을 보였다는 점에서 4번째 사건으로 이어 붙일 수 있으나, 동료 심사를 거친 학술지 게재가 아닌 회사 발표와 초고 단계이므로 보류하는 선택지도 있다.

영어 표기: `OpenAI`, `GPT-6`은 용어집에 있다. 용어집에 없는 표기는 `Onava`다.

주의: 실험 수치는 OpenAI 발표와 초고 기준이며 독립 재현이나 동료 심사를 거치지 않았다. 후보 선별 과정에서 기존 전문 생물정보학 도구가 함께 쓰였음을 빠뜨리지 않는다.

## 추가 확인 항목

- **Anthropic 나스닥 100(Nasdaq-100) 지수 조기 편입 발표(12월 3일)**: Nasdaq은 12월 3일(GlobeNewswire 배포) 조기 편입 규정(Fast Entry)에 따라 Anthropic(종목 기호 ANT)이 12월 21일 개장 전 나스닥 100 지수에 편입된다고 발표했다. `2026-11-anthropic-ipo`(3개)의 4번째 사건 후보가 될 수 있으나 실제 편입 발효(12월 21일) 이후 확정 여부를 보고 판단한다. [QuantisNow 배포 원문](https://www.quantisnow.com/insight/anthropic-pbc-to-join-the-nasdaq-100-index-inclusion-to-coincide-6816477) (2026-12-04 확인)
- **Alibaba Qwen4-35B-A3B 오픈 웨이트 공개(12월 4일)**: 알리바바 Qwen 팀은 차세대 Qwen4 계열의 첫 오픈 웨이트 네이티브 멀티모달 MoE 모델 `Qwen4-35B-A3B`(주 파라미터 약 35B·활성 약 3.8B·PLE 약 20.5B 포함 총 약 56B, 100만 토큰 문맥, Apache 2.0)를 Hugging Face에 공개했다. 단독 장면보다는 후보 5(Amazon Ergo 등)와 함께 오픈 웨이트·효율화 흐름으로 관찰한다. [Hugging Face 블로그](https://huggingface.co/blog/qwen4) (2026-12-04 확인)
- **리만 가설 Lean 형식 증명 30만 줄 압축본 공개(11월 25일) 및 arXiv 분석 논문(12월 1일)**: Anthropic 연구원 Luke Sernau 등이 1,700만 줄이던 리만 가설 Lean 증명을 약 30만 줄로 줄인 저장소(`lsernau/grh-lean`)를 공개했고, 12월 1일에는 기존 수학 기법 재조합 구조를 분석한 arXiv 초고가 올라왔다. `2026-11-formal-proofs`(4개)의 후속 진행으로 기록하며, 인간 이해와 학술지 심사 결과가 나올 때 다시 본다. [arXiv 논문](https://arxiv.org/html/2612.00887v1) (2026-12-04 확인)
- **OpenAI와 SpaceX의 Cursor(Grok Build) 모델 제공 유지 합의(12월 2일) 및 OpenAI 매출 정체 보도(12월 3~4일)**: OpenAI는 SpaceX의 Cursor 인수 이후 예정했던 모델 공급 중단을 철회하고 보호 조건을 강화해 제공을 유지하기로 했다. 같은 시기 언론은 OpenAI의 11월 말 연환산 매출이 약 500억 달러에서 2개월간 정체됐다고 보도했다(보도 기준, 회사 미공시). [OpenAI 발표](https://openai.com/index/our-decision-on-cursor-following-its-acquisition-by-spacex/) (2026-12-04 확인)
- **Apple Siri AI 언론사 제휴(11월 30일)와 Meta 휴대용 기기 Muse Charm(12월 3일)**: Apple은 AP·BBC·CNN·Guardian·Washington Post 등 언론사와 Siri AI 응답에 기사 콘텐츠와 출처 링크를 반영하는 제휴를 발표했다. Meta는 Muse 개인 AI 에이전트 전용 휴대 기기 `Muse Charm`(299달러)을 공개했다. 개별 제품·제휴 확장으로 분류해 추가 확인 항목에 남긴다. [Apple 뉴스룸](https://www.apple.com/newsroom/2026/11/apple-partnerships-expand-access-to-news-content-in-siri-ai-responses/), [Meta 뉴스룸](https://about.fb.com/news/2026/12/meet-muse-charm-the-on-the-go-device-made-just-for-your-muse/) (2026-12-04 확인)
- **한국 세무사 시험 AI 부정행위 자수 수석 합격자 구속영장 기각(12월 3일)**: 서울중앙지방법원은 자수와 증거 확보를 사유로 구속영장을 기각했으며 경찰 불구속 수사가 계속된다(보도 기준). `2026-11-korea-exam-cheating`(4개)의 후속은 기소나 판결 등 확정 결과 시점에 다시 본다.

## 이전 노트의 보류 항목 확인 (2026-12-04 기준)

- **캐릭터AI 42개 주·D.C. 법무장관 매각 반대 의견서(11월 20일, 11월 24일 노트 후보 3)**: 12월 2일 경매 낙찰과 18세 미만 데이터 이전 제외 발표가 나와 후보 3에 통합했다.
- **버지니아·오리건 주 법무장관 Grok 제소(11월 22~23일, 11월 24일 노트 후보 5) 및 캘리포니아주 OpenAI 제소(11월 16일)**: 12월 1일 뉴멕시코주 제소가 추가돼 3건(4개 주) 기준을 채웠으며, 후보 6에서 새 장면 구성을 제안했다.
- **Microsoft MAI와 Google Gemini 4 Neon(11월 17~18일, 11월 21일 노트 후보 7)**: 후보 5(Amazon Ergo·Trainium3SR·Claude 온프레미스) 및 Qwen4 공개와 함께 비용·공급 변화 새 장면 재료로 연계 검토 가능.
- **알렉산더 왕 경고(11월 22일)·존 히컨루퍼 상원의원 서한(11월 19일)·하원 코커스·NGA 원칙**: 구속력 있는 입법이나 합의 전 단계로 보류 유지(실제 사전학습 연기와 DeepSeek 정책 발표는 후보 2로 분리).
- **중국 AI 기술 23개 항목 수출 통제 초안(10월 16일, 11월 7일·21일·24일 노트)**: 11월 15일 의견 수렴 종료 이후 12월 4일 확인 범위에서도 확정 목록 공고를 찾지 못해 보류 유지(임시 사전 등록만 시행 중).
- **OpenAI 리눅스 커널 취약점 948개(11월 4일, 11월 10일·24일 노트)**: 변동 없음, 보류 유지.
- **Anthropic Claude Ship 베타(11월 23일, 11월 24일 노트 후보 6)**: 타사의 유사한 코드 승인·병합 에이전트 출시 미확인, 보류 유지.
