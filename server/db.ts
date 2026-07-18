import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '3306'),
});

pool.getConnection().catch((err) => {
    console.error('Unexpected error on database connection', err);
    process.exit(-1);
});

export const query = async (text: string, params?: any[]) => {
    const start = Date.now();
    const [result] = await pool.query(text, params);
    const duration = Date.now() - start;
    
    // Simulate pg result object format
    const rows = Array.isArray(result) ? result : [];
    const rowCount = Array.isArray(result) ? result.length : (result as any).affectedRows;
    
    console.log('executed query', { text, duration, rows: rowCount });
    return { rows, rowCount }; // Simulate pg response
};

export const getConnection = async () => {
    const client = await pool.getConnection();
    return client;
};
