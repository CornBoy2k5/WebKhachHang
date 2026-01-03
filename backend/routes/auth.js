const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendOTP, generateOTP } = require('../utils/emailService');

// Hàm hash MD5 (giống app C#)
function hashMD5(password) {
    return crypto.createHash('md5').update(password).digest('hex');
}

// ==========================================
// ĐĂNG KÝ TÀI KHOẢN (Tạo NguoiDung + KhachHang)
// ==========================================
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin'
            });
        }

        const pool = await poolPromise;

        // Kiểm tra email đã tồn tại trong NguoiDung
        const checkEmail = await pool.request()
            .input('email', sql.VarChar, email)
            .query('SELECT MaNguoiDung FROM NguoiDung WHERE TenDN = @email');

        if (checkEmail.recordset.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email đã được sử dụng'
            });
        }

        // Hash mật khẩu MD5 (giống app C#)
        const passwordHash = hashMD5(password);

        // Thêm vào NguoiDung (trigger sẽ tự tạo MaNguoiDung)
        await pool.request()
            .input('tenDN', sql.VarChar, email)
            .input('matKhau', sql.VarChar, passwordHash)
            .input('vaiTro', sql.NVarChar, 'Khách hàng')
            .query(`
                INSERT INTO NguoiDung (TenDN, MatKhau, VaiTro)
                VALUES (@tenDN, @matKhau, @vaiTro)
            `);

        // Lấy MaNguoiDung vừa tạo
        const newUser = await pool.request()
            .input('email', sql.VarChar, email)
            .query('SELECT MaNguoiDung FROM NguoiDung WHERE TenDN = @email');

        const maNguoiDung = newUser.recordset[0].MaNguoiDung;

        // Thêm vào bảng KhachHang
        await pool.request()
            .input('maKH', sql.VarChar, maNguoiDung)
            .input('ten', sql.NVarChar, fullName)
            .input('sdt', sql.VarChar, phone || null)
            .input('email', sql.VarChar, email)
            .query(`
                INSERT INTO KhachHang (MaKH, Ten, SDT, Email, DiemTichLuy)
                VALUES (@maKH, @ten, @sdt, @email, 0)
            `);

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công! Vui lòng đăng nhập.',
            odMaNguoiDung: maNguoiDung
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server: ' + error.message
        });
    }
});

// ==========================================
// ĐĂNG NHẬP (Kiểm tra NguoiDung + KhachHang)
// ==========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password, rememberMe } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        const pool = await poolPromise;
        const passwordHash = hashMD5(password);

        // Tìm trong NguoiDung với vai trò Khách hàng
        const result = await pool.request()
            .input('email', sql.VarChar, email)
            .input('matKhau', sql.VarChar, passwordHash)
            .query(`
                SELECT nd.MaNguoiDung, nd.TenDN, nd.TrangThai, nd.VaiTro,
                       kh.Ten, kh.SDT, kh.Email, kh.DiemTichLuy
                FROM NguoiDung nd
                LEFT JOIN KhachHang kh ON nd.MaNguoiDung = kh.MaKH
                WHERE nd.TenDN = @email AND nd.MatKhau = @matKhau
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        const user = result.recordset[0];

        // Kiểm tra tài khoản có active không
        if (user.TrangThai !== 'Kích hoạt') {
            return res.status(401).json({
                success: false,
                message: 'Tài khoản đã bị khóa'
            });
        }

        // Tạo JWT token
        const tokenExpiry = rememberMe ? '30d' : '24h';
        const token = jwt.sign(
            {
                maNguoiDung: user.MaNguoiDung,
                email: user.TenDN,
                fullName: user.Ten,
                vaiTro: user.VaiTro
            },
            process.env.JWT_SECRET,
            { expiresIn: tokenExpiry }
        );

        // Set cookie nếu remember me
        if (rememberMe) {
            res.cookie('token', token, {
                httpOnly: true,
                maxAge: 30 * 24 * 60 * 60 * 1000,
                sameSite: 'strict'
            });
        }

        res.json({
            success: true,
            message: 'Đăng nhập thành công',
            token,
            user: {
                maNguoiDung: user.MaNguoiDung,
                fullName: user.Ten,
                email: user.TenDN,
                phone: user.SDT,
                diemTichLuy: user.DiemTichLuy
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// ĐĂNG XUẤT
// ==========================================
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({
        success: true,
        message: 'Đăng xuất thành công'
    });
});

// ==========================================
// LẤY THÔNG TIN TÀI KHOẢN
// ==========================================
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('maNguoiDung', sql.VarChar, req.user.maNguoiDung)
            .query(`
                SELECT kh.MaKH, kh.Ten, kh.SDT, kh.Email, kh.DiemTichLuy
                FROM KhachHang kh
                WHERE kh.MaKH = @maNguoiDung
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài khoản'
            });
        }

        const user = result.recordset[0];
        res.json({
            success: true,
            user: {
                MaKH: user.MaKH,
                FullName: user.Ten,
                Phone: user.SDT,
                Email: user.Email,
                DiemTichLuy: user.DiemTichLuy
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// CẬP NHẬT THÔNG TIN TÀI KHOẢN
// ==========================================
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { fullName, phone } = req.body;
        const pool = await poolPromise;

        await pool.request()
            .input('maNguoiDung', sql.VarChar, req.user.maNguoiDung)
            .input('ten', sql.NVarChar, fullName)
            .input('sdt', sql.VarChar, phone)
            .query(`
                UPDATE KhachHang 
                SET Ten = @ten, SDT = @sdt
                WHERE MaKH = @maNguoiDung
            `);

        res.json({
            success: true,
            message: 'Cập nhật thông tin thành công'
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// GỬI OTP ĐỔI MẬT KHẨU
// ==========================================
router.post('/send-otp', authenticateToken, async (req, res) => {
    try {
        const maNguoiDung = req.user.maNguoiDung;
        const email = req.user.email;

        // Tạo OTP mới
        const otp = generateOTP();

        // Lưu OTP vào memory (production nên dùng Redis)
        global.otpStore = global.otpStore || {};
        global.otpStore[maNguoiDung] = {
            otp: otp,
            expiresAt: Date.now() + 5 * 60 * 1000 // 5 phút
        };

        // Gửi email OTP
        const sent = await sendOTP(email, otp, 'CHANGE_PASSWORD');

        if (sent) {
            res.json({
                success: true,
                message: 'Mã OTP đã được gửi đến email của bạn'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Không thể gửi email, vui lòng thử lại'
            });
        }

    } catch (error) {
        console.error('Send OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// XÁC THỰC OTP VÀ ĐỔI MẬT KHẨU
// ==========================================
router.post('/change-password', authenticateToken, async (req, res) => {
    try {
        const { otp, newPassword } = req.body;
        const maNguoiDung = req.user.maNguoiDung;

        if (!otp || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập mã OTP và mật khẩu mới'
            });
        }

        // Kiểm tra OTP
        const otpData = global.otpStore?.[maNguoiDung];
        
        if (!otpData || otpData.otp !== otp) {
            return res.status(400).json({
                success: false,
                message: 'Mã OTP không đúng'
            });
        }

        if (Date.now() > otpData.expiresAt) {
            return res.status(400).json({
                success: false,
                message: 'Mã OTP đã hết hạn'
            });
        }

        // Hash mật khẩu mới (MD5 giống app C#)
        const passwordHash = hashMD5(newPassword);

        const pool = await poolPromise;

        // Cập nhật mật khẩu
        await pool.request()
            .input('maNguoiDung', sql.VarChar, maNguoiDung)
            .input('matKhau', sql.VarChar, passwordHash)
            .query(`
                UPDATE NguoiDung 
                SET MatKhau = @matKhau 
                WHERE MaNguoiDung = @maNguoiDung
            `);

        // Xóa OTP đã sử dụng
        delete global.otpStore[maNguoiDung];

        res.json({
            success: true,
            message: 'Đổi mật khẩu thành công'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server'
        });
    }
});

// ==========================================
// KIỂM TRA TRẠNG THÁI ĐĂNG NHẬP
// ==========================================
router.get('/check-auth', authenticateToken, (req, res) => {
    res.json({
        success: true,
        isAuthenticated: true,
        user: {
            maNguoiDung: req.user.maNguoiDung,
            email: req.user.email,
            fullName: req.user.fullName
        }
    });
});

module.exports = router;
