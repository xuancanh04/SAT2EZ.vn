# Deploy: Vercel (FE) + Render (BE)

```
Vercel (React)  ──API──▶  Render (Express + SQLite + disk)
     │                           │
  sat2ez.vercel.app         sat2ez-api.onrender.com
```

---

## Bước 1 — Deploy Backend lên Render

### Cách A: Blueprint (nhanh)

1. Push code lên GitHub/GitLab.
2. [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**.
3. Chọn repo → Render đọc file `render.yaml` ở root.
4. Điền thủ công 2 biến bắt buộc (chưa có URL Vercel thì tạm dùng `https://localhost`):

| Biến | Giá trị |
|------|---------|
| `FRONTEND_URL` | `https://<tên-app>.vercel.app` |
| `CORS_ORIGINS` | `https://<tên-app>.vercel.app` |

5. **Deploy** → đợi build xong → copy URL API, ví dụ:  
   `https://sat2ez-api.onrender.com`

### Cách B: Web Service thủ công

| Mục | Giá trị |
|-----|---------|
| **Root Directory** | `backend` |
| **Runtime** | Node |
| **Build Command** | `npm run render:build` |
| **Start Command** | `npm run render:start` |
| **Health Check Path** | `/health` |

**Persistent Disk** (bắt buộc — SQLite mất data nếu không có):

| Mục | Giá trị |
|-----|---------|
| Mount Path | `/var/data` |
| Size | 1 GB |

**Environment Variables:**

```env
NODE_ENV=production
DATABASE_URL=file:/var/data/prod.db
JWT_ACCESS_SECRET=<openssl rand -hex 32>
JWT_REFRESH_SECRET=<openssl rand -hex 32>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=https://<tên-app>.vercel.app
CORS_ORIGINS=https://<tên-app>.vercel.app
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=noreply@sat2ez.com
```

### Seed dữ liệu demo (lần đầu)

Render Dashboard → service **sat2ez-api** → **Shell**:

```bash
npx tsx prisma/seed.ts
```

Hoặc local với `DATABASE_URL` trỏ Render (không khuyến nghị).

### Kiểm tra BE

```bash
curl https://sat2ez-api.onrender.com/health
curl https://sat2ez-api.onrender.com/api/auth/login \
  -X POST -H "Content-Type: application/json" \
  -d '{"email":"student@sat2ez.com","password":"Password123!"}'
```

> **Lưu ý free tier:** service sleep sau ~15 phút không dùng → request đầu có thể chậm 30–60s.

---

## Bước 2 — Deploy Frontend lên Vercel

1. [Vercel Dashboard](https://vercel.com) → **Add New Project** → import repo.
2. Cấu hình project:

| Mục | Giá trị |
|-----|---------|
| **Framework Preset** | Vite |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm ci` |

3. **Environment Variables** (Production):

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://sat2ez-api.onrender.com/api` |
| `VITE_APP_NAME` | `SAT2EZ` |

4. **Deploy**.

File `frontend/vercel.json` đã cấu hình SPA routing (React Router).

### Custom domain (tùy chọn)

Vercel → Settings → Domains → thêm `sat2ez.com`.

Sau đó **cập nhật Render**:

```env
FRONTEND_URL=https://sat2ez.com
CORS_ORIGINS=https://sat2ez.com,https://<tên-app>.vercel.app
```

Render → **Manual Deploy** hoặc push commit để restart.

---

## Bước 3 — Liên kết FE ↔ BE

| Phía | Biến | Trỏ tới |
|------|------|---------|
| **Vercel** | `VITE_API_URL` | `https://<render-service>.onrender.com/api` |
| **Render** | `FRONTEND_URL` | `https://<vercel-app>.vercel.app` |
| **Render** | `CORS_ORIGINS` | Cùng URL Vercel (+ custom domain nếu có) |

Sau khi đổi `VITE_API_URL` trên Vercel → **Redeploy** frontend (build lại mới nhúng URL).

---

## Checklist

- [ ] Render có **Persistent Disk** mount `/var/data`
- [ ] `DATABASE_URL=file:/var/data/prod.db`
- [ ] JWT secrets đã đổi (Render auto-generate nếu dùng blueprint)
- [ ] `CORS_ORIGINS` khớp domain Vercel (không slash cuối)
- [ ] `VITE_API_URL` kết thúc bằng `/api`
- [ ] Chạy seed lần đầu trên Render Shell
- [ ] Test login student + admin
- [ ] Cấu hình SMTP nếu cần quên mật khẩu

---

## Tài khoản test (sau seed)

| Role | Email | Password |
|------|-------|----------|
| Học sinh | `student@sat2ez.com` | `Password123!` |
| Admin | `admin@sat2ez.com` | `Password123!` |

---

## Xử lý lỗi thường gặp

| Triệu chứng | Nguyên nhân | Cách sửa |
|-------------|-------------|----------|
| CORS error trên browser | `CORS_ORIGINS` sai | Khớp chính xác origin Vercel (`https://...`) |
| API 404 từ FE | `VITE_API_URL` thiếu `/api` | Dùng `https://xxx.onrender.com/api` |
| Login OK local, fail prod | Chưa seed DB | Chạy `npx tsx prisma/seed.ts` trên Render |
| Data mất sau redeploy | Không có disk | Bật Persistent Disk + đúng `DATABASE_URL` |
| Request chậm đầu tiên | Render free sleep | Bình thường — nâng plan hoặc dùng cron ping |
