# SAT2EZ — Hướng dẫn deploy

## Tổng quan kiến trúc

```
Internet → Nginx (web:80) → /api/* → Node API (api:3001)
                         → /*     → React SPA (static)
                         SQLite   → volume sat2ez-data:/data/prod.db
```

---

## Cách 1: Docker Compose (khuyến nghị — VPS / server riêng)

### Yêu cầu

- Docker + Docker Compose v2
- Domain trỏ về IP server (tùy chọn HTTPS)

### Các bước

**1. Clone code lên server**

```bash
git clone <repo-url> sat2ez
cd sat2ez
```

**2. Tạo file `.env`**

```bash
cp .env.production.example .env
```

Chỉnh sửa `.env`:

| Biến | Bắt buộc | Ghi chú |
|------|----------|---------|
| `JWT_ACCESS_SECRET` | Có | `openssl rand -hex 32` |
| `JWT_REFRESH_SECRET` | Có | `openssl rand -hex 32` |
| `FRONTEND_URL` | Có | `https://your-domain.com` |
| `CORS_ORIGINS` | Có | Cùng domain frontend |
| `RUN_SEED` | Lần đầu | `true` lần đầu, sau đó `false` |
| `SMTP_*` | Nếu cần email | Quên mật khẩu |

**3. Build và chạy**

```bash
docker compose up -d --build
```

**4. Kiểm tra**

```bash
curl http://localhost/health
curl http://localhost/api/auth/login -X POST -H "Content-Type: application/json" -d "{\"email\":\"student@sat2ez.com\",\"password\":\"Password123!\"}"
```

Mở trình duyệt: `http://<IP-server>` hoặc domain.

**5. HTTPS (Let's Encrypt)**

Cài Caddy hoặc Certbot reverse proxy trước cổng 80, hoặc dùng Cloudflare proxy.

Ví dụ Caddyfile:

```
your-domain.com {
    reverse_proxy localhost:80
}
```

Sau khi có HTTPS, cập nhật `.env`:

```
FRONTEND_URL=https://your-domain.com
CORS_ORIGINS=https://your-domain.com
```

Rồi restart API:

```bash
docker compose up -d api
```

### Lệnh hữu ích

```bash
docker compose logs -f          # xem log
docker compose ps             # trạng thái
docker compose down           # dừng
docker compose up -d --build  # cập nhật sau khi pull code mới
```

---

## Cách 2: Vercel (FE) + Render (BE) — **khuyến nghị nếu không dùng Docker**

Xem hướng dẫn chi tiết: **[DEPLOY-VERCEL-RENDER.md](./DEPLOY-VERCEL-RENDER.md)**

Tóm tắt:

| | Vercel | Render |
|---|--------|--------|
| Thư mục | `frontend` | `backend` |
| Build | `npm run build` | `npm run render:build` |
| Env chính | `VITE_API_URL=https://xxx.onrender.com/api` | `FRONTEND_URL`, `CORS_ORIGINS`, `DATABASE_URL` |

---

## Cách 3: Deploy tách riêng (tổng quát)

### Frontend (Vercel / Netlify / Cloudflare Pages)

1. Root directory: `frontend`
2. Build: `npm run build`
3. Output: `dist`
4. Biến môi trường:

```
VITE_API_URL=https://api.your-domain.com/api
VITE_APP_NAME=SAT2EZ
```

5. Redirect SPA: mọi route → `index.html` (Vercel tự xử lý với Vite).

### Backend (Railway / Render / Fly.io)

1. Root directory: `backend`
2. Build: `npm ci && npm run build && npx prisma generate`
3. Start: `npx prisma db push && node dist/index.js`
4. Biến môi trường — xem `backend/.env.example`
5. **Database:** SQLite chỉ phù hợp single instance + persistent disk. Production nhiều user nên chuyển PostgreSQL (đổi `provider` trong `schema.prisma`).

```
NODE_ENV=production
DATABASE_URL=...
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
FRONTEND_URL=https://your-domain.com
CORS_ORIGINS=https://your-domain.com
```

---

## Build thủ công (không Docker)

```bash
# Cài dependencies
npm run install:all

# Backend
cd backend
cp .env.example .env   # chỉnh production
npm run build
npx prisma db push
npm run db:seed          # lần đầu
npm start

# Frontend (terminal khác)
cd frontend
cp .env.example .env     # VITE_API_URL=https://api.your-domain.com/api
npm run build
npx serve -s dist -l 80  # hoặc nginx serve dist
```

---

## Tài khoản demo (sau seed)

| Role | Email | Password |
|------|-------|----------|
| Học sinh | `student@sat2ez.com` | `Password123!` |
| Admin | `admin@sat2ez.com` | `Password123!` |

**Production:** đặt `RUN_SEED=false`, đổi mật khẩu admin, hoặc xóa tài khoản demo.

---

## Checklist trước go-live

- [ ] Đổi `JWT_ACCESS_SECRET` và `JWT_REFRESH_SECRET`
- [ ] `FRONTEND_URL` / `CORS_ORIGINS` đúng domain HTTPS
- [ ] Cấu hình SMTP cho quên mật khẩu
- [ ] `RUN_SEED=false` sau lần seed đầu
- [ ] Backup volume `sat2ez-data` (SQLite) định kỳ
- [ ] Tắt/demo account hoặc đổi mật khẩu mặc định
