-- =====================================================
-- Database Schema cho Website Khách Hàng Nhà Hàng
-- =====================================================

-- Tạo Database (nếu chưa có)
-- CREATE DATABASE RestaurantDB;
-- GO

-- USE RestaurantDB;
-- GO

-- =====================================================
-- Bảng Khách Hàng (Customers)
-- =====================================================
CREATE TABLE Customers (
    CustomerID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Phone NVARCHAR(20),
    PasswordHash NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    IsActive BIT DEFAULT 1
);

-- =====================================================
-- Bảng OTP để xác thực
-- =====================================================
CREATE TABLE OTPCodes (
    OTPID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT FOREIGN KEY REFERENCES Customers(CustomerID),
    Email NVARCHAR(100),
    OTPCode NVARCHAR(6) NOT NULL,
    Purpose NVARCHAR(50) NOT NULL, -- 'CHANGE_PASSWORD', 'VERIFY_EMAIL'
    ExpiresAt DATETIME NOT NULL,
    IsUsed BIT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- =====================================================
-- Bảng Danh mục món ăn
-- =====================================================
CREATE TABLE Categories (
    CategoryID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(255),
    IsActive BIT DEFAULT 1
);

-- =====================================================
-- Bảng Món ăn (MenuItems)
-- =====================================================
CREATE TABLE MenuItems (
    ItemID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryID INT FOREIGN KEY REFERENCES Categories(CategoryID),
    ItemName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Price DECIMAL(10,2) NOT NULL,
    ImageURL NVARCHAR(500),
    IsBestSeller BIT DEFAULT 0,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- =====================================================
-- Bảng Khuyến mãi (Promotions)
-- =====================================================
CREATE TABLE Promotions (
    PromotionID INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(1000),
    DiscountPercent DECIMAL(5,2),
    DiscountAmount DECIMAL(10,2),
    ImageURL NVARCHAR(500),
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- =====================================================
-- Bảng Chương trình/Sự kiện (Events)
-- =====================================================
CREATE TABLE Events (
    EventID INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(2000),
    ImageURL NVARCHAR(500),
    EventDate DATETIME,
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- =====================================================
-- Bảng Bàn (Tables)
-- =====================================================
CREATE TABLE RestaurantTables (
    TableID INT IDENTITY(1,1) PRIMARY KEY,
    TableNumber NVARCHAR(20) NOT NULL,
    Capacity INT NOT NULL,
    Location NVARCHAR(100), -- VD: 'Tầng 1', 'Sân vườn'
    IsActive BIT DEFAULT 1
);

-- =====================================================
-- Bảng Đặt bàn (Reservations)
-- =====================================================
CREATE TABLE Reservations (
    ReservationID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT FOREIGN KEY REFERENCES Customers(CustomerID),
    TableID INT FOREIGN KEY REFERENCES RestaurantTables(TableID),
    ReservationDate DATE NOT NULL,
    ReservationTime TIME NOT NULL,
    NumberOfGuests INT NOT NULL,
    SpecialRequest NVARCHAR(500),
    Status NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Confirmed', 'Cancelled', 'Completed'
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME
);

-- =====================================================
-- Bảng Thông tin nhà hàng (Restaurant Info)
-- =====================================================
CREATE TABLE RestaurantInfo (
    InfoID INT IDENTITY(1,1) PRIMARY KEY,
    RestaurantName NVARCHAR(200) NOT NULL,
    Address NVARCHAR(500),
    Phone NVARCHAR(20),
    Email NVARCHAR(100),
    OpeningHours NVARCHAR(200),
    Description NVARCHAR(2000),
    LogoURL NVARCHAR(500),
    FacebookURL NVARCHAR(500),
    InstagramURL NVARCHAR(500),
    MapEmbedURL NVARCHAR(1000)
);

-- =====================================================
-- Dữ liệu mẫu
-- =====================================================

-- Thông tin nhà hàng
INSERT INTO RestaurantInfo (RestaurantName, Address, Phone, Email, OpeningHours, Description)
VALUES (
    N'Nhà Hàng Việt Nam',
    N'123 Đường ABC, Quận 1, TP.HCM',
    '0901088317',
    'Ducthangduong8@gmail.com',
    N'10:00 - 22:00 (Thứ 2 - Chủ nhật)',
    N'Nhà hàng ẩm thực Việt Nam với các món ăn truyền thống được chế biến từ nguyên liệu tươi ngon.'
);

-- Danh mục
INSERT INTO Categories (CategoryName, Description) VALUES 
(N'Khai vị', N'Các món khai vị'),
(N'Món chính', N'Các món chính'),
(N'Tráng miệng', N'Các món tráng miệng'),
(N'Đồ uống', N'Nước uống các loại');

-- Món ăn mẫu (Best Sellers)
INSERT INTO MenuItems (CategoryID, ItemName, Description, Price, ImageURL, IsBestSeller) VALUES 
(2, N'Phở Bò Đặc Biệt', N'Phở bò với nước dùng hầm xương 12 tiếng, thịt bò tái chín', 75000, 'images/pho-bo.jpg', 1),
(2, N'Cơm Tấm Sườn Bì Chả', N'Cơm tấm với sườn nướng, bì, chả trứng', 65000, 'images/com-tam.jpg', 1),
(2, N'Bún Chả Hà Nội', N'Bún chả với thịt nướng than hoa truyền thống', 70000, 'images/bun-cha.jpg', 1),
(1, N'Gỏi Cuốn Tôm Thịt', N'Gỏi cuốn tươi với tôm, thịt, rau sống', 45000, 'images/goi-cuon.jpg', 1),
(3, N'Chè Ba Màu', N'Chè đậu đỏ, đậu xanh, thạch dừa', 35000, 'images/che-ba-mau.jpg', 0);

-- Khuyến mãi mẫu
INSERT INTO Promotions (Title, Description, DiscountPercent, StartDate, EndDate, ImageURL) VALUES 
(N'Giảm 20% Cuối Tuần', N'Giảm 20% tất cả món ăn vào Thứ 7 và Chủ nhật', 20, '2026-01-01', '2026-01-31', 'images/promo-weekend.jpg'),
(N'Combo Gia Đình', N'Combo 4 người chỉ 399k (tiết kiệm 100k)', NULL, '2026-01-01', '2026-02-28', 'images/promo-family.jpg'),
(N'Happy Hour', N'Giảm 30% đồ uống từ 14h-17h', 30, '2026-01-01', '2026-03-31', 'images/promo-happyhour.jpg');

-- Sự kiện mẫu
INSERT INTO Events (Title, Description, EventDate, StartDate, EndDate, ImageURL) VALUES 
(N'Đêm Nhạc Acoustic', N'Thưởng thức âm nhạc acoustic mỗi tối Thứ 6', '2026-01-10', '2026-01-01', '2026-03-31', 'images/event-acoustic.jpg'),
(N'Lớp Nấu Ăn Miễn Phí', N'Học nấu các món Việt Nam cùng đầu bếp', '2026-01-15', '2026-01-15', '2026-01-15', 'images/event-cooking.jpg'),
(N'Tiệc Tất Niên 2026', N'Đặt tiệc tất niên với ưu đãi đặc biệt', '2026-01-25', '2026-01-01', '2026-01-30', 'images/event-yearend.jpg');

-- Bàn mẫu
INSERT INTO RestaurantTables (TableNumber, Capacity, Location) VALUES 
('A1', 2, N'Tầng 1 - Cửa sổ'),
('A2', 2, N'Tầng 1 - Cửa sổ'),
('B1', 4, N'Tầng 1 - Trung tâm'),
('B2', 4, N'Tầng 1 - Trung tâm'),
('C1', 6, N'Tầng 2 - VIP'),
('C2', 8, N'Tầng 2 - VIP'),
('D1', 10, N'Sân vườn'),
('D2', 12, N'Sân vườn');

PRINT N'✅ Database schema và dữ liệu mẫu đã được tạo thành công!';
