import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const seed = async () => {
    const dbName = process.env.DB_NAME || 'dormsync_db';
    
    // Connect without specific database to ensure it exists
    const initClient = await mysql.createConnection({
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        password: process.env.DB_PASSWORD,
        port: parseInt(process.env.DB_PORT || '3306'),
    });
    await initClient.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await initClient.end();

    const pool = mysql.createPool({
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: dbName,
        password: process.env.DB_PASSWORD,
        port: parseInt(process.env.DB_PORT || '3306'),
        multipleStatements: true
    });

    const client = await pool.getConnection();
    try {
        console.log('Connected to database. Seeding data...');

        // Create Users Table
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id VARCHAR(50) PRIMARY KEY,
                password VARCHAR(100) NOT NULL,
                role VARCHAR(20) NOT NULL,
                name VARCHAR(100)
            );
        `);
        console.log('Created users table.');

        // Clear existing data to avoid conflicts with manual runs
        await client.query('DELETE FROM users WHERE id IN (\'USER\', \'KISHORE\', \'TECH\')');

        // Insert Data
        await client.query(`
            INSERT INTO users (id, password, role, name) VALUES 
            ('USER', '1234', 'resident', 'Student Name'),
            ('KISHORE', '12345678', 'warden', 'Kishore'),
            ('TECH', '1234', 'technician', 'Technician Name');
        `);
        console.log('Inserted user data.');

        console.log('Database seeded successfully!');
    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        client.release();
        await pool.end();
    }
};

seed();
