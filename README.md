# 🍜 Website Khách Hàng Nhà Hàng Việt Nam

Website dành cho khách hàng nhà hàng với các chức năng đặt bàn, xem menu, khuyến mãi và sự kiện.

## 📞 Thông tin liên hệ

- **Điện thoại:** 0901088317
- **Email:** Ducthangduong8@gmail.com
- **Facebook:** [facebook.com/ngo.thang.837808](https://www.facebook.com/ngo.thang.837808)
- **Instagram:** [instagram.com/nthangdd_31](https://www.instagram.com/nthangdd_31/)
- **TikTok:** [tiktok.com/@ngothang81](https://www.tiktok.com/@ngothang81)

---

## 📁 Cấu trúc thư mục

```
khachhang/
├── NhaHang.sql                 # File SQL đầy đủ cho database
├── README.md                   # File hướng dẫn này
│
├── backend/                    # Backend API (Node.js + Express)
│   ├── config/
│   │   └── db.js              # Cấu hình kết nối SQL Server
│   ├── database/
│   │   └── schema.sql         # Database schema và dữ liệu mẫu
│   ├── middleware/
│   │   └── auth.js            # Middleware xác thực JWT
│   ├── routes/
│   │   ├── auth.js            # API đăng ký, đăng nhập, đổi mật khẩu
│   │   ├── restaurant.js      # API lấy thông tin nhà hàng, menu
│   │   └── reservation.js     # API đặt bàn
│   ├── utils/
│   │   └── emailService.js    # Service gửi email OTP
│   ├── .env                   # Cấu hình môi trường (tạo từ .env.example)
│   ├── package.json           # Dependencies
│   ├── server.js              # Entry point chính
│   ├── simple-server.js       # Server đơn giản (backup)
│   └── test-connection.js     # Test kết nối database
│
└── frontend/                   # Frontend (HTML/CSS/JS thuần)
    ├── css/
    │   └── style.css          # Stylesheet chính
    ├── js/
    │   ├── config.js          # Cấu hình API URL và constants
    │   ├── auth.js            # Xử lý authentication
    │   └── main.js            # Logic chính của ứng dụng
    └── index.html             # Trang chủ (Single Page Application)
```

---

## 🚀 Hướng dẫn cài đặt

### Bước 1: Yêu cầu hệ thống

| Phần mềm | Phiên bản | Ghi chú |
|----------|-----------|---------|
| Node.js | >= 14.x | [Download](https://nodejs.org/) |
| SQL Server | 2016+ | Express edition miễn phí |
| SQL Server Native Client | 11.0 | Cài cùng SQL Server |
| npm | >= 6.x | Đi kèm Node.js |

### Bước 2: Cài đặt Database

**Cách 1: Sử dụng file NhaHang.sql (khuyến nghị)**

1. Mở **SQL Server Management Studio (SSMS)**
2. Kết nối tới SQL Server của bạn
3. Mở file `NhaHang.sql` 
4. Nhấn **Execute (F5)** để chạy

**Cách 2: Sử dụng file schema.sql**

1. Tạo database mới tên `NhaHang`:
   ```sql
   CREATE DATABASE NhaHang;
   ```
2. Chọn database `NhaHang`
3. Chạy file `backend/database/schema.sql`

### Bước 3: Cấu hình Backend

1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```

2. Tạo file `.env` với nội dung sau:
   ```env
   # Database Configuration
   DB_SERVER=localhost\SQLEXPRESS    # Hoặc tên instance của bạn (vd: localhost\SERVER_19)
   DB_DATABASE=NhaHang
   
   # JWT Secret (thay đổi trong production)
   JWT_SECRET=your_super_secret_key_here_change_in_production
   
   # Server Port
   PORT=3000
   
   # Email Configuration (để gửi OTP đổi mật khẩu)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   ```

3. **Cấu hình Email (Gmail):**
   - Vào [Google Account](https://myaccount.google.com/) > **Security**
   - Bật **2-Step Verification**
   - Vào **App passwords** > Tạo password mới cho "Mail"
   - Copy password vào `EMAIL_PASSWORD`

### Bước 4: Cài đặt Dependencies

```bash
cd backend
npm install
```

### Bước 5: Kiểm tra kết nối Database

```bash
node test-connection.js
```

Nếu thành công sẽ hiển thị: `✅ Đã kết nối SQL Server - Database: NhaHang`

### Bước 6: Chạy Backend Server

**Development mode (auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server sẽ chạy tại: **http://localhost:3000**

### Bước 7: Chạy Frontend

**Cách 1: Mở trực tiếp** (đơn giản nhất)
- Mở file `frontend/index.html` bằng trình duyệt

**Cách 2: Live Server (VS Code)**
- Cài extension "Live Server"
- Click phải vào `index.html` > "Open with Live Server"

**Cách 3: Backend serve static** (production)
- Backend đã cấu hình serve thư mục frontend
- Truy cập: **http://localhost:3000**

---

## 📋 Tính năng chi tiết

### 🏠 Trang chủ (Public - không cần đăng nhập)

| Tính năng | Mô tả |
|-----------|-------|
| Hero Slideshow | Slideshow tự động các món best seller |
| Best Sellers | Danh sách món ăn bán chạy nhất |
| Khuyến mãi | Các chương trình giảm giá đang hiệu lực |
| Sự kiện | Các sự kiện, chương trình đang diễn ra |
| Liên hệ | Thông tin nhà hàng, bản đồ Google Maps |

### 🔐 Xác thực người dùng

| Tính năng | Mô tả |
|-----------|-------|
| Đăng ký | Tạo tài khoản mới với email |
| Đăng nhập | Email + mật khẩu |
| Remember Me | Ghi nhớ đăng nhập 7 ngày |
| Đăng xuất | Xóa session |

### 👤 Quản lý tài khoản (yêu cầu đăng nhập)

| Tính năng | Mô tả |
|-----------|-------|
| Xem profile | Thông tin cá nhân |
| Cập nhật profile | Đổi họ tên, số điện thoại |
| Đổi mật khẩu | Xác thực OTP qua email |
| Điểm thưởng | Xem điểm tích lũy |

### 🍽️ Đặt bàn (yêu cầu đăng nhập)

| Tính năng | Mô tả |
|-----------|-------|
| Chọn thời gian | Ngày, giờ, số khách |
| Xem bàn trống | Hiển thị bàn khả dụng |
| Đặt bàn | Chọn bàn + ghi chú |
| Lịch sử | Xem các đơn đặt bàn |
| Hủy đặt | Hủy đơn chưa xác nhận |

---

## 🔌 API Endpoints

### Auth API (`/api/auth`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/register` | Đăng ký tài khoản | ❌ |
| POST | `/login` | Đăng nhập | ❌ |
| POST | `/logout` | Đăng xuất | ✅ |
| GET | `/profile` | Lấy thông tin tài khoản | ✅ |
| PUT | `/profile` | Cập nhật thông tin | ✅ |
| POST | `/send-otp` | Gửi OTP đổi mật khẩu | ✅ |
| POST | `/change-password` | Đổi mật khẩu với OTP | ✅ |

### Restaurant API (`/api/restaurant`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/info` | Thông tin nhà hàng | ❌ |
| GET | `/bestsellers` | Danh sách best seller | ❌ |
| GET | `/promotions` | Khuyến mãi hiệu lực | ❌ |
| GET | `/events` | Sự kiện đang diễn ra | ❌ |
| GET | `/menu` | Menu theo danh mục | ❌ |

### Reservation API (`/api/reservations`)

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| GET | `/available-tables` | Bàn trống theo thời gian | ✅ |
| POST | `/` | Tạo đặt bàn mới | ✅ |
| GET | `/my-reservations` | Lịch sử đặt bàn | ✅ |
| PUT | `/cancel/:id` | Hủy đặt bàn | ✅ |

---

## 🔒 Bảo mật

- **Password Hashing:** bcrypt với salt rounds = 10
- **JWT Token:** Access token có thời hạn 24h (hoặc 7 ngày với Remember Me)
- **OTP:** Mã 6 số ngẫu nhiên, hết hạn sau 5 phút
- **CORS:** Đã cấu hình cho phép frontend truy cập
- **SQL Injection:** Sử dụng parameterized queries

---

## 🎨 Tùy chỉnh giao diện

### Thay đổi màu sắc

Sửa CSS variables trong `frontend/css/style.css`:

```css
:root {
    --primary-color: #e74c3c;      /* Màu chính (đỏ) */
    --secondary-color: #2c3e50;    /* Màu phụ (xanh đậm) */
    --accent-color: #f39c12;       /* Màu nhấn (vàng) */
    --text-color: #333;            /* Màu chữ */
    --background-color: #f8f9fa;   /* Màu nền */
}
```

### Thay đổi ảnh slideshow

Sửa trong `frontend/js/main.js` hoặc `frontend/js/config.js`:

```javascript
SLIDESHOW_IMAGES: [
    {
        url: 'https://your-image-url.com/image1.jpg',
        title: 'Tiêu đề 1',
        description: 'Mô tả 1'
    },
    // Thêm ảnh khác...
]
```

### Thay đổi thông tin liên hệ

Cập nhật trong các file:
- `frontend/index.html` - Thông tin hiển thị mặc định
- `frontend/js/main.js` - Dữ liệu fallback
- `backend/routes/restaurant.js` - API response
- Database table `RestaurantInfo`

---

## 🔗 Đồng bộ với App C# nội bộ

Website sử dụng **chung database** với ứng dụng quản lý nội bộ (C#):

| Bảng | Web | App nội bộ |
|------|-----|------------|
| `NguoiDung` | Đăng ký/đăng nhập | Quản lý |
| `KhachHang` | Tự động tạo khi đăng ký | Quản lý |
| `MonAn` | Chỉ xem | Thêm/Sửa/Xóa |
| `KhuyenMai` | Chỉ xem | Quản lý |
| `Ban` | Xem & đặt | Quản lý |
| `DatBan` | Tạo đặt bàn | Xác nhận/Hủy |

---

## 🐛 Xử lý lỗi thường gặp

### Lỗi kết nối Database

```
❌ Lỗi kết nối Database: [Microsoft][SQL Server Native Client 11.0]...
```

**Giải pháp:**
1. Kiểm tra SQL Server đang chạy (Services > SQL Server)
2. Kiểm tra tên instance trong `.env` (DB_SERVER)
3. Đảm bảo SQL Server cho phép Windows Authentication
4. Kiểm tra SQL Server Native Client 11.0 đã cài

### Lỗi CORS

```
Access to fetch at 'http://localhost:3000' from origin 'null' has been blocked by CORS
```

**Giải pháp:**
- Mở frontend qua Live Server thay vì mở file trực tiếp
- Hoặc truy cập qua `http://localhost:3000`

### Lỗi gửi Email OTP

```
Error: Invalid login: 535-5.7.8 Username and Password not accepted
```

**Giải pháp:**
1. Bật 2-Step Verification trong Google Account
2. Tạo App Password mới
3. Cập nhật EMAIL_PASSWORD trong `.env`

### Lỗi "Cannot find module"

```
Error: Cannot find module 'express'
```

**Giải pháp:**
```bash
cd backend
npm install
```

---

## 📝 Scripts có sẵn

```bash
# Chạy server development (auto-reload khi thay đổi code)
npm run dev

# Chạy server production
npm start

# Test kết nối database
node test-connection.js
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | SQL Server 2016+ |
| DB Driver | msnodesqlv8 (Windows Authentication) |
| Authentication | JWT (JSON Web Token) |
| Password Hashing | bcrypt |
| Email Service | Nodemailer + Gmail SMTP |
| Icons | Font Awesome 6 |
| Maps | Google Maps Embed |

---

## 📱 Responsive Design

Website hỗ trợ hiển thị tốt trên:
- 💻 Desktop (> 1024px)
- 📱 Tablet (768px - 1024px)
- 📱 Mobile (< 768px)

---

## 📄 License

MIT License - Tự do sử dụng và chỉnh sửa.

---

## 👨‍💻 Tác giả

- **Ngô Thắng**
- 📧 Email: Ducthangduong8@gmail.com
- 📱 Phone: 0901088317
- 🔗 Facebook: [ngo.thang.837808](https://www.facebook.com/ngo.thang.837808)
- 📸 Instagram: [nthangdd_31](https://www.instagram.com/nthangdd_31/)
- 🎵 TikTok: [@ngothang81](https://www.tiktok.com/@ngothang81)
