const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');

// ==========================================
// LẤY DANH SÁCH MÓN (TỪ BẢNG Mon + ThucDon)
// ==========================================
router.get('/menu', async (req, res) => {
    try {
        const { maThucDon } = req.query;
        const pool = await poolPromise;

        let query = `
            SELECT m.MaMon, m.Ten AS TenMon, m.Gia, m.DiemTichLuy,
                   td.MaThucDon, td.Ten AS TenThucDon, td.MoTa
            FROM Mon m
            LEFT JOIN ThucDon td ON m.MaThucDon = td.MaThucDon
        `;

        const request = pool.request();

        if (maThucDon) {
            query += ' WHERE m.MaThucDon = @maThucDon';
            request.input('maThucDon', sql.VarChar, maThucDon);
        }

        query += ' ORDER BY td.Ten, m.Ten';

        const result = await request.query(query);

        res.json({
            success: true,
            data: result.recordset.map(item => ({
                ItemID: item.MaMon,
                ItemName: item.TenMon,
                Price: item.Gia,
                DiemTichLuy: item.DiemTichLuy,
                CategoryID: item.MaThucDon,
                CategoryName: item.TenThucDon,
                Description: item.MoTa
            }))
        });
    } catch (error) {
        console.error('Get menu error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY DANH SÁCH BEST SELLER (Món có DiemTichLuy cao)
// ==========================================
router.get('/bestsellers', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query(`
                SELECT TOP 8 m.MaMon, m.Ten AS TenMon, m.Gia, m.DiemTichLuy,
                       td.MaThucDon, td.Ten AS TenThucDon
                FROM Mon m
                LEFT JOIN ThucDon td ON m.MaThucDon = td.MaThucDon
                ORDER BY m.DiemTichLuy DESC, m.Gia DESC
            `);

        res.json({
            success: true,
            data: result.recordset.map(item => ({
                ItemID: item.MaMon,
                ItemName: item.TenMon,
                Price: item.Gia,
                DiemTichLuy: item.DiemTichLuy,
                CategoryName: item.TenThucDon,
                Description: `Điểm tích lũy: ${item.DiemTichLuy || 0}`,
                ImageURL: null
            }))
        });
    } catch (error) {
        console.error('Get bestsellers error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY DANH SÁCH KHUYẾN MÃI ĐANG HIỆU LỰC
// ==========================================
router.get('/promotions', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query(`
                SELECT MaKM, Ten, MoTa, DiemCan, GiaTriGiam, LoaiGiam, 
                       NgayBD, NgayKT, TrangThai
                FROM KhuyenMai
                WHERE TrangThai = N'Hoạt động'
                AND (NgayKT IS NULL OR NgayKT >= GETDATE())
                ORDER BY NgayKT
            `);

        res.json({
            success: true,
            data: result.recordset.map(km => ({
                PromotionID: km.MaKM,
                Title: km.Ten,
                Description: km.MoTa,
                DiemCan: km.DiemCan,
                DiscountPercent: km.LoaiGiam === 'Phần trăm' ? km.GiaTriGiam : null,
                DiscountAmount: km.LoaiGiam === 'Tiền mặt' ? km.GiaTriGiam : null,
                LoaiGiam: km.LoaiGiam,
                StartDate: km.NgayBD,
                EndDate: km.NgayKT
            }))
        });
    } catch (error) {
        console.error('Get promotions error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY DANH SÁCH DANH MỤC (ThucDon)
// ==========================================
router.get('/categories', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query(`
                SELECT MaThucDon, Ten, MoTa
                FROM ThucDon
                ORDER BY Ten
            `);

        res.json({
            success: true,
            data: result.recordset.map(td => ({
                CategoryID: td.MaThucDon,
                CategoryName: td.Ten,
                Description: td.MoTa
            }))
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY DANH SÁCH BÀN (Từ bảng Ban)
// ==========================================
router.get('/tables', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .query(`
                SELECT MaBan, Ten, Loai, TrangThai, TienCoc
                FROM Ban
                ORDER BY Ten
            `);

        res.json({
            success: true,
            data: result.recordset.map(ban => ({
                TableID: ban.MaBan,
                TableNumber: ban.Ten,
                TableType: ban.Loai,
                Status: ban.TrangThai,
                Deposit: ban.TienCoc
            }))
        });
    } catch (error) {
        console.error('Get tables error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY THÔNG TIN NHÀ HÀNG (Static - vì không có bảng)
// ==========================================
router.get('/info', async (req, res) => {
    try {
        // Thông tin tĩnh vì database không có bảng thông tin nhà hàng
        res.json({
            success: true,
            data: {
                RestaurantName: 'Nhà Hàng Việt Nam',
                Address: '123 Đường Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
                Phone: '0901088317',
                Email: 'Ducthangduong8@gmail.com',
                OpeningHours: '10:00 - 22:00 (Thứ 2 - Chủ nhật)',
                Description: 'Nhà hàng ẩm thực Việt Nam với không gian sang trọng'
            }
        });
    } catch (error) {
        console.error('Get restaurant info error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// LẤY SỰ KIỆN (Static vì không có bảng Events)
// ==========================================
router.get('/events', async (req, res) => {
    try {
        // Trả về mảng rỗng để frontend dùng static data
        res.json({
            success: true,
            data: []
        });
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

module.exports = router;
