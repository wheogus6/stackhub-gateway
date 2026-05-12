# stackhub-gateway

## 개요

StackHub 서비스의 API Gateway 서버입니다.  
클라이언트(프론트엔드)의 요청을 각 백엔드 서비스로 프록시하며, CORS 처리 및 클라이언트 IP 전달을 담당합니다.

---

## 기술 스택

| 항목 | 내용 |
|------|------|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express |
| Proxy | http-proxy-middleware |
| 환경변수 | dotenv |

---

## 아키텍처

```
클라이언트 (localhost:3001)
        ↓
Gateway Server (localhost:3000)
        ├── /api/auth  →  Auth Service (localhost:8070)
        └── /api/core  →  Core Service (localhost:8080)
```

---

## 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

프로젝트 루트에 `.env` 파일 생성:

```env
AUTH_API_URL=http://localhost:8070
CORE_API_URL=http://localhost:8080
```

### 3. 서버 실행

```bash
npm run dev    # 개발 환경
npm run start  # 프로덕션 환경
```

---

## API 라우팅

| 경로 | 프록시 대상 | 설명 |
|------|------------|------|
| `/api/auth/**` | AUTH_API_URL | 인증/인가 서비스 |
| `/api/core/**` | CORE_API_URL | 결제/정산 서비스 |
| `/health` | - | 게이트웨이 헬스체크 |

---

## 주요 기능

### CORS
- 허용 오리진: `http://localhost:3001`
- 허용 메서드: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`
- 허용 헤더: `Content-Type`, `Authorization`, `X-CLIENT-IP`
- 자격증명(credentials) 허용

### 클라이언트 IP 전달
프록시 요청 시 클라이언트의 실제 IP를 `X-CLIENT-IP` 헤더에 담아 백엔드 서비스로 전달합니다.  
`X-Forwarded-For` 헤더가 있을 경우 해당 값을 우선 사용합니다.

### 요청 로깅
모든 요청에 대해 메서드와 URL을 콘솔에 출력합니다.
```
[GATEWAY] POST /api/auth/login
[GATEWAY] GET /api/core/payments
```

---

## 환경변수 목록

| 변수명 | 설명 | 예시 |
|--------|------|------|
| `AUTH_API_URL` | 인증 서비스 주소 | `http://localhost:8070` |
| `CORE_API_URL` | 코어 서비스 주소 | `http://localhost:8080` |

> ⚠️ 두 변수 중 하나라도 누락될 경우 서버가 시작되지 않습니다.

---

## 헬스체크

```
GET /health
```

```json
{
  "status": "OK",
  "message": "Gateway Server Running"
}
```
