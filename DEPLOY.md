# 🚀 Hướng dẫn Deploy Website Nhà Hàng

## Kiến trúc Deploy

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│   Frontend      │  ───►   │   Backend       │  ───►   │   Database      │
│   (Vercel)      │  API    │   (Render)      │  SQL    │   (Azure SQL)   │
│                 │         │                 │         │                 │
│   FREE ✓        │         │   FREE ✓        │         │   FREE ✓        │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

---

## Bước 1: Tạo Database trên Azure (Miễn phí)

### 1.1. Tạo tài khoản Azure
1. Vào [portal.azure.com](https://portal.azure.com)
2. Đăng ký tài khoản (được $200 credit miễn phí)

### 1.2. Tạo SQL Database
1. Tìm **"SQL databases"** > **Create**
2. Cấu hình:
   - **Resource group:** Tạo mới `nhahang-rg`
   - **Database name:** `NhaHang`
   - **Server:** Create new
     - **Server name:** `nhahang-server` (sẽ thành nhahang-server.database.windows.net)
     - **Location:** Southeast Asia
     - **Authentication:** SQL authentication
     - **Admin login:** `nhahangadmin`
     - **Password:** Tạo password mạnh
   - **Compute + storage:** Click "Configure database"
     - Chọn **Free** tier (32GB, 100K vCore seconds/month)

3. **Networking:**
   - Chọn **Public endpoint**
   - **Allow Azure services:** Yes
   - **Add current client IP:** Yes

4. Click **Review + Create** > **Create**

### 1.3. Import Database
1. Vào database vừa tạo > **Query editor**
2. Đăng nhập với tài khoản admin
3. Copy nội dung file `NhaHang.sql` và chạy

---

## Bước 2: Deploy Backend lên Render (Miễn phí)

### 2.1. Push code lên GitHub

```bash
# Trong thư mục khachhang
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nhahang.git
git push -u origin main
```

### 2.2. Deploy trên Render

1. Vào [render.com](https://render.com) > Sign up với GitHub
2. Click **New +** > **Web Service**
3. Kết nối repo GitHub
4. Cấu hình:
   - **Name:** `nhahang-api`
   - **Region:** Singapore
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

5. **Environment Variables** (click Advanced):

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DB_SERVER` | `nhahang-server.database.windows.net` |
| `DB_DATABASE` | `NhaHang` |
| `DB_USER` | `nhahangadmin` |
| `DB_PASSWORD` | `your_password` |
| `DB_PORT` | `1433` |
| `DB_TRUST_CERT` | `true` |
| `DB_USE_WINDOWS_AUTH` | `false` |
| `JWT_SECRET` | `random_string_32_chars` |
| `EMAIL_HOST` | `smtp.gmail.com` |
| `EMAIL_PORT` | `587` |
| `EMAIL_USER` | `your_email@gmail.com` |
| `EMAIL_PASSWORD` | `your_app_password` |

6. Click **Create Web Service**
7. Đợi deploy xong, copy URL (vd: `https://nhahang-api.onrender.com`)

### 2.3. Cập nhật Frontend config

Mở file `frontend/js/config.js` và thay URL:

```javascript
// Dòng 15
return 'https://nhahang-api.onrender.com/api';  // ← Thay bằng URL thật
```

---

## Bước 3: Deploy Frontend lên Vercel (Miễn phí)

### 3.1. Deploy qua Vercel CLI

```bash
# Cài Vercel CLI
npm install -g vercel

# Trong thư mục khachhang (root)
vercel

# Trả lời:
# - Set up and deploy? Y
# - Which scope? Chọn account
# - Link to existing project? N  
# - Project name? nhahang-web
# - In which directory is your code? ./
# - Override settings? N
```

### 3.2. Hoặc Deploy qua Dashboard

1. Vào [vercel.com](https://vercel.com) > Sign up với GitHub
2. **Add New Project** > Import repo
3. Cấu hình:
   - **Framework Preset:** Other
   - **Root Directory:** `./` (để nguyên)
4. Click **Deploy**

### 3.3. URL Production

Sau khi deploy, bạn sẽ có:
- **Frontend:** `https://nhahang-web.vercel.app`
- **Backend:** `https://nhahang-api.onrender.com`

---

## Bước 4: Cấu hình Domain riêng (Tùy chọn)

### Vercel (Frontend)
1. Project Settings > Domains
2. Add domain: `nhahangvietnam.com`
3. Cấu hình DNS:
   - **A Record:** `76.76.19.19`
   - **CNAME www:** `cname.vercel-dns.com`

### Render (Backend)
1. Service Settings > Custom Domain
2. Add domain: `api.nhahangvietnam.com`
3. Cấu hình CNAME theo hướng dẫn

---

## 📋 Checklist Deploy

### Database (Azure)
- [ ] Tạo tài khoản Azure
- [ ] Tạo SQL Database (Free tier)
- [ ] Cấu hình Firewall cho phép access
- [ ] Import file NhaHang.sql

### Backend (Render)  
- [ ] Push code lên GitHub
- [ ] Tạo Web Service trên Render
- [ ] Cấu hình Environment Variables
- [ ] Test API: `https://your-app.onrender.com/api/health`

### Frontend (Vercel)
- [ ] Cập nhật API_URL trong config.js
- [ ] Commit và push thay đổi
- [ ] Deploy lên Vercel
- [ ] Test website

---

## 🐛 Troubleshooting

### Backend không kết nối được Database

```
Error: Login failed for user 'nhahangadmin'
```

**Giải pháp:**
1. Kiểm tra lại password trong Environment Variables
2. Vào Azure > SQL Server > Networking > Add IP của Render:
   - `0.0.0.0` - `255.255.255.255` (cho phép tất cả - chỉ dùng test)

### Frontend không gọi được API

```
CORS error: No 'Access-Control-Allow-Origin' header
```

**Giải pháp:**
Kiểm tra `backend/server.js` đã có domain vercel trong CORS config.

### Render service bị sleep (Free tier)

Free tier sẽ ngủ sau 15 phút không có request. Request đầu tiên sẽ mất ~30s để wake up.

**Giải pháp:** 
- Dùng [UptimeRobot](https://uptimerobot.com) để ping mỗi 14 phút
- Hoặc upgrade lên paid plan ($7/month)

---

## 💰 Chi phí

| Service | Plan | Giới hạn | Chi phí |
|---------|------|----------|---------|
| Vercel | Hobby | 100GB bandwidth | **$0** |
| Render | Free | 750 giờ/tháng, sleep sau 15p | **$0** |
| Azure SQL | Free | 32GB, 100K vCore/month | **$0** |

**Tổng: $0/tháng** (với traffic vừa phải)

---

## 📞 Hỗ trợ

- 📧 Email: Ducthangduong8@gmail.com
- 📱 Phone: 0901088317
- 🔗 Facebook: [ngo.thang.837808](https://www.facebook.com/ngo.thang.837808)
