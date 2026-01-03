const nodemailer = require('nodemailer');

// Cấu hình email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Hàm gửi OTP
const sendOTP = async (email, otp, purpose) => {
    let subject, htmlContent;
    
    if (purpose === 'CHANGE_PASSWORD') {
        subject = '🔐 Mã OTP Đổi Mật Khẩu - Nhà Hàng Việt Nam';
        htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #e74c3c, #c0392b); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1 style="margin: 0;">🍜 Nhà Hàng Việt Nam</h1>
                </div>
                <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Yêu cầu đổi mật khẩu</h2>
                    <p style="color: #666;">Bạn đã yêu cầu đổi mật khẩu cho tài khoản của mình. Vui lòng sử dụng mã OTP dưới đây:</p>
                    <div style="background: #fff; border: 2px dashed #e74c3c; padding: 20px; text-align: center; margin: 20px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #e74c3c; letter-spacing: 8px;">${otp}</span>
                    </div>
                    <p style="color: #999; font-size: 14px;">⏰ Mã OTP có hiệu lực trong 5 phút.</p>
                    <p style="color: #999; font-size: 14px;">Nếu bạn không yêu cầu đổi mật khẩu, vui lòng bỏ qua email này.</p>
                </div>
                <div style="text-align: center; padding: 20px; color: #999;">
                    <p>&copy; 2026 Nhà Hàng Việt Nam. All rights reserved.</p>
                </div>
            </div>
        `;
    } else {
        subject = '✉️ Xác Thực Email - Nhà Hàng Việt Nam';
        htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #27ae60, #2ecc71); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1 style="margin: 0;">🍜 Nhà Hàng Việt Nam</h1>
                </div>
                <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Xác thực email của bạn</h2>
                    <p style="color: #666;">Cảm ơn bạn đã đăng ký! Vui lòng sử dụng mã OTP dưới đây để xác thực email:</p>
                    <div style="background: #fff; border: 2px dashed #27ae60; padding: 20px; text-align: center; margin: 20px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #27ae60; letter-spacing: 8px;">${otp}</span>
                    </div>
                    <p style="color: #999; font-size: 14px;">⏰ Mã OTP có hiệu lực trong 5 phút.</p>
                </div>
                <div style="text-align: center; padding: 20px; color: #999;">
                    <p>&copy; 2026 Nhà Hàng Việt Nam. All rights reserved.</p>
                </div>
            </div>
        `;
    }

    const mailOptions = {
        from: `"Nhà Hàng Việt Nam" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: subject,
        html: htmlContent
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP sent to ${email}`);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return false;
    }
};

// Tạo mã OTP ngẫu nhiên 6 chữ số
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = {
    sendOTP,
    generateOTP
};
