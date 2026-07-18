import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query } from './db';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (req.method === 'POST') {
        console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    next();
});

// Test Route
app.get('/', (req, res) => {
    res.send('DormSync Backend is running!');
});

// Test Database Connection
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await query('SELECT NOW() as now');
        res.json({ message: 'Database connected successfully', time: (result.rows as any)[0].now });
    } catch (err: any) {
        console.error(err);
        res.status(500).json({ error: 'Database connection failed', details: err.message });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    const { role, id, password } = req.body;

    try {
        // Query the database to find a user with the matching ID, password, and role
        // Note: In a production app, never store passwords in plain text. Use hashing (e.g., bcrypt).
        const result = await query(
            'SELECT * FROM users WHERE id = ? AND password = ? AND role = ?',
            [id, password, role]
        );

        if (result.rows.length > 0) {
            res.json({ success: true, user: result.rows[0] });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Get all residents
app.get('/api/residents', async (req, res) => {
    try {
        const result = await query('SELECT * FROM users WHERE role = ?', ['resident']);
        res.json({ success: true, residents: result.rows });
    } catch (error: any) {
        console.error('Error fetching residents:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Add a new resident
// Helper to generate full list of capacities
const generateHostelLayout = () => {
    // Configuration: 4 Floors, 10 Rooms per floor (101-110, 201-210...), 4 Beds (A,B,C,D)
    const floors = [1, 2, 3, 4];
    const roomsPerFloor = 10;
    const beds = ['A', 'B', 'C', 'D'];
    const layout: any = {};

    floors.forEach(floor => {
        layout[floor] = {};
        for (let r = 1; r <= roomsPerFloor; r++) {
            const roomNum = `${floor}${r.toString().padStart(2, '0')}`; // e.g., 101, 110
            layout[floor][roomNum] = [...beds];
        }
    });
    return layout;
};

// Get available allocations
app.get('/api/allocations/available', async (req, res) => {
    try {
        const layout = generateHostelLayout();

        // Fetch occupied slots
        const result = await query('SELECT floor_number, room_number, bed_allocation FROM users WHERE role = ?', ['resident']);

        // Remove occupied slots from layout
        result.rows.forEach((row: any) => {
            const { floor_number, room_number, bed_allocation } = row;
            if (layout[floor_number] && layout[floor_number][room_number]) {
                layout[floor_number][room_number] = layout[floor_number][room_number].filter((b: string) => b !== bed_allocation);
            }
        });

        res.json({ success: true, layout });
    } catch (error: any) {
        console.error('Error fetching allocations:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Add a new resident
app.post('/api/residents', async (req, res) => {
    const { id, name, password, roomNumber, floorNumber, bedAllocation, phone, email } = req.body;

    if (!id || !name || !password) {
        res.status(400).json({ success: false, message: 'Missing required fields' });
        return;
    }

    try {
        // Check if user already exists
        const checkUser = await query('SELECT * FROM users WHERE id = ?', [id]);
        if (checkUser.rows.length > 0) {
            res.status(409).json({ success: false, message: 'User ID already exists' });
            return;
        }

        // Validate allocation availability
        if (floorNumber && roomNumber && bedAllocation) {
            const checkAllocation = await query(
                'SELECT * FROM users WHERE floor_number = ? AND room_number = ? AND bed_allocation = ?',
                [floorNumber, roomNumber, bedAllocation]
            );
            if (checkAllocation.rows.length > 0) {
                res.status(409).json({ success: false, message: 'This bed is already occupied.' });
                return;
            }
        }

        await query(
            'INSERT INTO users (id, password, role, name, room_number, floor_number, bed_allocation, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, password, 'resident', name, roomNumber || null, floorNumber || null, bedAllocation || null, phone || null, email || null]
        );

        res.status(201).json({ success: true, message: 'Resident added successfully' });
    } catch (error: any) {
        console.error('Error adding resident:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

app.delete('/api/residents/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query('DELETE FROM users WHERE id = ? AND role = ?', [id, 'resident']);

        if (result.rowCount === 0) {
            res.status(404).json({ success: false, message: 'Resident not found' });
        } else {
            res.json({ success: true, message: 'Resident removed successfully' });
        }
    } catch (error: any) {
        console.error('Error removing resident:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
