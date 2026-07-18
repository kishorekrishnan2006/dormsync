            ADD COLUMN IF NOT EXISTS room_number VARCHAR(20),
            ADD COLUMN IF NOT EXISTS floor_number VARCHAR(10),
            ADD COLUMN IF NOT EXISTS bed_allocation VARCHAR(10),
            ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
            ADD COLUMN IF NOT EXISTS email VARCHAR(100);
        `);
        console.log('Migration successful.');
    } catch (err) {
        console.error('Migration error:', err);
    } finally {
        client.release();
        await pool.end();
    }
};

migrate();
