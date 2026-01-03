require('dotenv').config();

// Detect environment
const isProduction = process.env.NODE_ENV === 'production';
const useWindowsAuth = process.env.DB_USE_WINDOWS_AUTH === 'true' || !isProduction;

let query, testConnection, Request, poolPromise;

if (useWindowsAuth && !isProduction) {
    // ============================================
    // LOCAL: Sử dụng msnodesqlv8 với Windows Auth
    // ============================================
    const msnodesqlv8 = require('msnodesqlv8');
    
    const serverString = process.env.DB_SERVER || 'localhost\\SERVER_19';
    const database = process.env.DB_DATABASE || 'NhaHang';
    const connectionString = `Driver={SQL Server Native Client 11.0};Server=${serverString};Database=${database};Trusted_Connection=yes;`;

    console.log('🔧 [LOCAL MODE] Đang kết nối tới:', serverString, '- Database:', database);

    query = function(sql, params = []) {
        return new Promise((resolve, reject) => {
            msnodesqlv8.query(connectionString, sql, params, (err, rows) => {
                if (err) {
                    console.error('SQL Error:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    };

    testConnection = async function() {
        try {
            await query('SELECT 1 as test');
            console.log('✅ Đã kết nối SQL Server (Windows Auth) - Database:', database);
            return true;
        } catch (err) {
            console.error('❌ Lỗi kết nối Database:', err.message);
            return false;
        }
    };

    Request = class {
        constructor() {
            this.params = {};
        }

        input(name, type, value) {
            if (arguments.length === 2) {
                value = type;
            }
            this.params[name] = value;
            return this;
        }

        async query(sqlString) {
            try {
                let finalSql = sqlString;
                
                for (const [name, value] of Object.entries(this.params)) {
                    const regex = new RegExp(`@${name}\\b`, 'g');
                    if (typeof value === 'string') {
                        finalSql = finalSql.replace(regex, `N'${value.replace(/'/g, "''")}'`);
                    } else if (value instanceof Date) {
                        finalSql = finalSql.replace(regex, `'${value.toISOString()}'`);
                    } else if (value === null) {
                        finalSql = finalSql.replace(regex, 'NULL');
                    } else {
                        finalSql = finalSql.replace(regex, value);
                    }
                }
                
                const rows = await query(finalSql);
                return { recordset: rows, rowsAffected: [rows.length || 0] };
            } catch (err) {
                throw err;
            }
        }
    };

    poolPromise = testConnection().then(connected => {
        if (connected) {
            return { request: () => new Request() };
        }
        return null;
    });

} else {
    // ============================================
    // PRODUCTION: Sử dụng mssql với SQL Auth
    // ============================================
    const mssql = require('mssql');
    
    const config = {
        server: process.env.DB_SERVER || 'localhost',
        database: process.env.DB_DATABASE || 'NhaHang',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        port: parseInt(process.env.DB_PORT) || 1433,
        options: {
            encrypt: true, // Required for Azure
            trustServerCertificate: process.env.DB_TRUST_CERT === 'true'
        },
        pool: {
            max: 10,
            min: 0,
            idleTimeoutMillis: 30000
        }
    };

    console.log('🔧 [PRODUCTION MODE] Đang kết nối tới:', config.server, '- Database:', config.database);

    poolPromise = mssql.connect(config)
        .then(pool => {
            console.log('✅ Đã kết nối SQL Server (SQL Auth) - Database:', config.database);
            return pool;
        })
        .catch(err => {
            console.error('❌ Lỗi kết nối Database:', err.message);
            return null;
        });

    query = async function(sql, params = []) {
        const pool = await poolPromise;
        if (!pool) throw new Error('Database not connected');
        const result = await pool.request().query(sql);
        return result.recordset;
    };

    testConnection = async function() {
        try {
            const pool = await poolPromise;
            return pool !== null;
        } catch (err) {
            return false;
        }
    };

    Request = class {
        constructor() {
            this.request = null;
            this.initPromise = poolPromise.then(pool => {
                if (pool) this.request = pool.request();
            });
        }

        input(name, type, value) {
            if (arguments.length === 2) {
                value = type;
                type = undefined;
            }
            this.initPromise.then(() => {
                if (this.request) {
                    if (type) {
                        this.request.input(name, mssql[type], value);
                    } else {
                        this.request.input(name, value);
                    }
                }
            });
            return this;
        }

        async query(sqlString) {
            await this.initPromise;
            if (!this.request) throw new Error('Database not connected');
            return await this.request.query(sqlString);
        }
    };
}

// SQL types for compatibility
const sql = {
    Int: 'Int',
    NVarChar: 'NVarChar',
    DateTime: 'DateTime',
    Decimal: 'Decimal',
    VarChar: 'VarChar',
    Money: 'Money',
    Float: 'Float',
    Bit: 'Bit'
};

module.exports = {
    sql,
    poolPromise,
    query,
    Request,
    testConnection
};
