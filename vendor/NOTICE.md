# 외부 리소스

브라우저가 외부 스크립트를 실행하지 않도록 다음 원본 파일을 함께 배포한다. 각 배포 패키지의 SHA-512 무결성 값을 확인했다.

- [Pretendard 1.3.9](https://github.com/orioncactus/pretendard) · SIL OFL 1.1 · pretendard-LICENSE.txt
- [Tesseract.js 5.1.1](https://github.com/naptha/tesseract.js) · Apache 2.0 · tesseract-LICENSE.txt 및 번들별 LICENSE.txt
- [Tesseract.js-core 5.1.1](https://github.com/naptha/tesseract.js-core) · Apache 2.0 · core-LICENSE.txt
- [Tessdata](https://github.com/naptha/tessdata) · Apache 2.0 · tessdata-LICENSE.txt. 중국어 간체와 영어 학습 데이터는 @tesseract.js-data/chi_sim 및 eng 1.0.0의 4.0.0_best_int 버전을 사용한다.

## 로도스 테마 전용 글꼴

- [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) · 굵기 700, 영문 대문자와 숫자·기호 · [SIL OFL 1.1](ChakraPetch-LICENSE.txt)
- [Noto Sans KR](https://fonts.google.com/noto/specimen/Noto+Sans+KR) · 굵기 750, 화면 제목과 고정 메뉴에 쓰는 한글 · [SIL OFL 1.1](NotoSansKR-LICENSE.txt)

두 글꼴 모두 필요한 글자만 추려 WOFF2로 변환했다. 페이지를 사용할 때 외부 폰트 서버에 접속하지 않는다.
