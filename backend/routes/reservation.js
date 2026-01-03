const express = require('express');
const router = express.Router();
const { sql, poolPromise } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// ==========================================
// LẤY DANH SÁCH BÀN TRỐNG
// ==========================================
router.get('/available-tables', authenticateToken, async (req, res) => {
    try {
        const { date, time } = req.query;

        if (!date || !time) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng chọn ngày và giờ'
            });
        }

        const pool = await poolPromise;

        // Lấy các bàn đang Trống hoặc chưa có đặt trong khoảng thời gian đó
        const result = await pool.request()
            .input('date', sql.Date, date)
            .input('time', sql.VarChar, time)
            .query(`
                SELECT b.MaBan, b.Ten, b.Loai, b.TrangThai, b.TienCoc
                FROM Ban b
                WHERE b.TrangThai = N'Trống'
                AND b.MaBan NOT IN (
                    SELECT db.MaBan 
                    FROM DatBan db 
                    WHERE CAST(db.ThoiGian AS DATE) = @date 
                    AND db.TrangThai IN (N'Chờ phản hồi', N'Đã xác nhận')
                    AND ABS(DATEDIFF(MINUTE, CAST(db.ThoiGian AS TIME), CAST(@time AS TIME))) < 120
                )
                ORDER BY b.Loai, b.Ten
            `);

        res.json({
            success: true,
            data: result.recordset.map(ban => ({
                TableID: ban.MaBan,
                TableNumber: ban.Ten,
                TableType: ban.Loai,
                Status: ban.TrangThai,
                Deposit: ban.TienCoc,
                Capacity: ban.Loai === 'VIP' ? 8 : 4, // Giả định sức chứa
                Location: ban.Loai
            }))
        });

    } catch (error) {
        console.error('Get available tables error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// ==========================================
// ĐẶT BÀN (Thêm vào bảng DatBan)
// ==========================================
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { tableId, date, time, guests, specialRequest } = req.body;
        const maNguoiDung = req.user.maNguoiDung;

        if (!tableId || !date || !time) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin đặt bàn'
            });
        }

        const pool = await poolPromise;

        // Lấy thông tin khách hàng
        const khachHang = await pool.request()
            .input('maKH', sql.VarChar, maNguoiDung)
            .query('SELECT Ten, SDT FROM KhachHang WHERE MaKH = @maKH');

        if (khachHang.recordset.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Không tìm thấy thông tin khách hàng'
            });
        }

        const kh = khachHang.recordset[0];

        // Kiểm tra bàn có tồn tại và trống không
        const tableCheck = await pool.request()
            .input('maBan', sql.VarChar, tableId)
            .query(`
                SELECT MaBan, Ten, TrangThai 
                FROM Ban 
                WHERE MaBan = @maBan
            `);

        if (tableCheck.recordset.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Bàn không tồn tại'
            });
        }

        // Kiểm tra bàn đã được đặt chưa (trong khoảng 2 tiếng)
        const conflictCheck = await pool.request()
            .input('maBan', sql.VarChar, tableId)
            .input('date', sql.Date, date)
            .input('time', sql.VarChar, time)
            .query(`
                SELECT MaDatBan 
                FROM DatBan 
                WHERE MaBan = @maBan 
                AND CAST(ThoiGian AS DATE) = @date 
                AND TrangThai IN (N'Chờ phản hồi', N'Đã xác nhận')
                AND ABS(DATEDIFF(MINUTE, CAST(ThoiGian AS TIME), CAST(@time AS TIME))) < 120
            `);

        if (conflictCheck.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Bàn đã được đặt vào thời điểm này'
            });
        }

        // Tạo datetime từ date và time
        const thoiGian = new Date(`${date}T${time}:00`);

        // Tạo đặt bàn mới (trigger sẽ tự tạo MaDatBan)
        await pool.request()
            .input('maBan', sql.VarChar, tableId)
            .input('tenKH', sql.NVarChar, kh.Ten)
            .input('sdt', sql.VarChar, kh.SDT || '')
            .input('thoiGian', sql.DateTime, thoiGian)
            .input('trangThai', sql.NVarChar, 'Chờ phản hồi')
            .query(`
                INSERT INTO DatBan (MaBan, TenKH, SDT, ThoiGian, TrangThai)
                VALUES (@maBan, @tenKH, @sdt, @thoiGian, @trangThai)
            `);

        // Lấy mã đặt bàn vừa tạo
        const newReservation = await pool.request()
            .input('maBan', sql.VarChar, tableId)
            .input('tenKH', sql.NVarChar, kh.Ten)
            .query(`
                SELECT TOP 1 MaDatBan 
                FROM DatBan 
                WHERE MaBan = @maBan AND TenKH = @tenKH
                ORDER BY ThoiGian DESC
            `);

        res.status(201).json({
            success: true,
            message: 'Đặt bàn thành công! Chúng tôi sẽ xác nhận trong thời gian sớm nhất.',
            reservationId: newReservation.recordset[0]?.MaDatBan
        });

    } catch (error) {
        console.error('Create reservation error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// ==========================================
// LẤY DANH SÁCH ĐẶT BÀN CỦA KHÁCH HÀNG
// ==========================================
router.get('/my-reservations', authenticateToken, async (req, res) => {
    try {
        const maNguoiDung = req.user.maNguoiDung;
        const pool = await poolPromise;

        // Lấy tên khách hàng
        const khResult = await pool.request()
            .input('maKH', sql.VarChar, maNguoiDung)
            .query('SELECT Ten, SDT FROM KhachHang WHERE MaKH = @maKH');

        if (khResult.recordset.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const tenKH = khResult.recordset[0].Ten;
        const sdtKH = khResult.recordset[0].SDT;

        // Lấy danh sách đặt bàn theo tên hoặc SDT
        const result = await pool.request()
            .input('tenKH', sql.NVarChar, tenKH)
            .input('sdt', sql.VarChar, sdtKH || '')
            .query(`
                SELECT db.MaDatBan, db.MaBan, db.TenKH, db.SDT, 
                       db.ThoiGian, db.TrangThai,
                       b.Ten AS TenBan, b.Loai
                FROM DatBan db
                INNER JOIN Ban b ON db.MaBan = b.MaBan
                WHERE db.TenKH = @tenKH OR db.SDT = @sdt
                ORDER BY db.ThoiGian DESC
            `);

        res.json({
            success: true,
            data: result.recordset.map(r => ({
                ReservationID: r.MaDatBan,
                ReservationDate: r.ThoiGian,
                ReservationTime: r.ThoiGian,
                NumberOfGuests: r.Loai === 'VIP' ? 8 : 4,
                Status: r.TrangThai,
                TableNumber: r.TenBan,
                Location: r.Loai,
                CustomerName: r.TenKH,
                Phone: r.SDT
            }))
        });

    } catch (error) {
        console.error('Get my reservations error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// HỦY ĐẶT BÀN
// ==========================================
router.put('/cancel/:id', authenticateToken, async (req, res) => {
    try {
        const maDatBan = req.params.id;
        const maNguoiDung = req.user.maNguoiDung;
        const pool = await poolPromise;

        // Lấy tên khách hàng
        const khResult = await pool.request()
            .input('maKH', sql.VarChar, maNguoiDung)
            .query('SELECT Ten FROM KhachHang WHERE MaKH = @maKH');

        const tenKH = khResult.recordset[0]?.Ten;

        // Kiểm tra đặt bàn có thuộc về khách hàng không
        const checkResult = await pool.request()
            .input('maDatBan', sql.VarChar, maDatBan)
            .input('tenKH', sql.NVarChar, tenKH)
            .query(`
                SELECT MaDatBan, TrangThai, ThoiGian
                FROM DatBan 
                WHERE MaDatBan = @maDatBan AND TenKH = @tenKH
            `);

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đặt bàn'
            });
        }

        const reservation = checkResult.recordset[0];

        // Không thể hủy nếu đã hoàn thành hoặc đã hủy
        if (reservation.TrangThai === 'Đã hủy') {
            return res.status(400).json({
                success: false,
                message: 'Đặt bàn này đã được hủy trước đó'
            });
        }

        // Cập nhật trạng thái
        await pool.request()
            .input('maDatBan', sql.VarChar, maDatBan)
            .query(`
                UPDATE DatBan 
                SET TrangThai = N'Đã hủy'
                WHERE MaDatBan = @maDatBan
            `);

        res.json({
            success: true,
            message: 'Hủy đặt bàn thành công'
        });

    } catch (error) {
        console.error('Cancel reservation error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

module.exports = router;
