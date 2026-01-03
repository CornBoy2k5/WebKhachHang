require('dotenv').config();
const express = require('express');
const msnodesqlv8 = require('msnodesqlv8');

const app = express();
app.use(express.json());

// Connection string với SQL Server Native Client 11.0
const serverString = process.env.DB_SERVER || 'localhost\\SERVER_19';
const database = process.env.DB_DATABASE || 'NhaHang';
const connectionString = `Driver={SQL Server Native Client 11.0};Server=${serverString};Database=${database};Trusted_Connection=yes;`;

console.log('🔧 Đang kết nối tới:', serverString, '- Database:', database);
console.log('📌 Connection string:', connectionString);

// Helper function để query
function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        msnodesqlv8.query(connectionString, sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Test route
app.get('/api/test', async (req, res) => {
    try {
        const result = await query('SELECT TOP 3 * FROM NguoiDung');
        res.json({ success: true, data: result });
    } catch (err) {
        console.error('Query error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Test connection first
async function start() {
    try {
        const result = await query('SELECT 1 as test');
        console.log('✅ Đã kết nối SQL Server - Database:', database);
        
        const PORT = 3000;
        const server = app.listen(PORT, () => {
            console.log(`✅ Server running on http://localhost:${PORT}`);
            console.log('📌 Press Ctrl+C to stop');
        });
        
        // Keep server alive
        server.keepAliveTimeout = 120000;
        server.headersTimeout = 120000;
        
    } catch (err) {
        console.error('❌ Lỗi kết nối Database:', err.message);
        process.exit(1);
    }
}

start();
