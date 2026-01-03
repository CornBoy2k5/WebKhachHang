const jwt = require('jsonwebtoken');

// Middleware xác thực JWT token
const authenticateToken = (req, res, next) => {
    // Lấy token từ header hoặc cookie
    const authHeader = req.headers['authorization'];
    const tokenFromHeader = authHeader && authHeader.split(' ')[1];
    const tokenFromCookie = req.cookies?.token;
    
    const token = tokenFromHeader || tokenFromCookie;
    
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Vui lòng đăng nhập để tiếp tục' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                message: 'Token không hợp lệ hoặc đã hết hạn' 
            });
        }
        // user object from token: { maNguoiDung, email, fullName, vaiTro }
        req.user = user;
        next();
    });
};

// Middleware kiểm tra token (không bắt buộc đăng nhập)
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const tokenFromHeader = authHeader && authHeader.split(' ')[1];
    const tokenFromCookie = req.cookies?.token;
    
    const token = tokenFromHeader || tokenFromCookie;
    
    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    next();
};

module.exports = {
    authenticateToken,
    optionalAuth
};
