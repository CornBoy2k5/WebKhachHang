const sql = require('mssql/msnodesqlv8');

// Connection string format cho msnodesqlv8
const connectionString = "Driver={SQL Server Native Client 11.0};Server=localhost\\SERVER_19;Database=NhaHang;Trusted_Connection=yes;";

const config = {
    connectionString: connectionString
};

console.log('🔧 Testing connection to localhost\\SERVER_19 (Connection String)...');

sql.connect(config)
    .then(pool => {
        console.log('✅ Connected successfully!');
        return pool.request().query('SELECT TOP 1 * FROM NguoiDung');
    })
    .then(result => {
        console.log('📊 Query result:', result.recordset);
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
