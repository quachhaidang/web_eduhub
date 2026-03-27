require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// ================= FILE UPLOAD CONFIG (Multer) =================
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage });
app.use('/uploads', express.static('uploads'));

let db;

// ================= DATABASE (SQLite) =================
const initDB = async () => {
    db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    console.log('✅ SQLite connected!');

    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            _id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        );

        CREATE TABLE IF NOT EXISTS documents (
            _id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            category TEXT NOT NULL,
            fileUrl TEXT,
            createdBy INTEGER,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(createdBy) REFERENCES users(_id)
        );

        CREATE TABLE IF NOT EXISTS messages (
            _id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            userId INTEGER NOT NULL,
            username TEXT NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(userId) REFERENCES users(_id)
        );
    `);

    // Khởi tạo tài khoản Admin mặc định
    const adminExists = await db.get('SELECT * FROM users WHERE email = ?', ['admin@gmail.com']);
    if (!adminExists) {
        const hashedPassword = await bcrypt.hash('123456', 10);
        await db.run(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            ['Admin', 'admin@gmail.com', hashedPassword, 'admin']
        );
        console.log('✅ Default Admin created: admin@gmail.com / 123456');
    }
};

initDB().catch(console.error);

// ================= MIDDLEWARE =================
const authMiddleware = (req, res, next) => {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) { res.status(401).json({ message: 'Token is not valid' }); }
};

const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access denied' });
    next();
};

// ================= ROUTES =================
// 0. Chat: Lấy tin nhắn & Gửi tin nhắn
app.get('/api/chat', async (req, res) => {
    try {
        const messages = await db.all('SELECT * FROM messages ORDER BY createdAt ASC LIMIT 100');
        res.json(messages);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/chat', authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        const user = await db.get('SELECT username, isBlocked FROM users WHERE _id = ?', [req.user.id]);
        if (user.isBlocked) return res.status(403).json({ message: 'Tài khoản của bạn đã bị chặn nhắn tin!' });
        
        const result = await db.run(
            'INSERT INTO messages (text, userId, username) VALUES (?, ?, ?)',
            [text, req.user.id, user.username]
        );
        const newMessage = await db.get('SELECT * FROM messages WHERE _id = ?', [result.lastID]);
        res.status(201).json(newMessage);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/chat/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await db.run('DELETE FROM messages WHERE _id = ?', [req.params.id]);
        res.json({ message: 'Xóa tin nhắn thành công!' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// Moderation: Chặn/Bỏ chặn người dùng
app.post('/api/users/:id/toggle-block', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const user = await db.get('SELECT isBlocked FROM users WHERE _id = ?', [req.params.id]);
        if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        
        const newStatus = user.isBlocked ? 0 : 1;
        await db.run('UPDATE users SET isBlocked = ? WHERE _id = ?', [newStatus, req.params.id]);
        res.json({ message: newStatus ? 'Đã chặn người dùng!' : 'Đã bỏ chặn người dùng!', isBlocked: newStatus });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 1. Auth: Đăng ký
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const exists = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (exists) return res.status(400).json({ message: 'Email đã tồn tại!' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.run(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        res.status(201).json({ message: 'Đăng ký thành công!' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 2. Auth: Đăng nhập
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) return res.status(400).json({ message: 'Tài khoản không tồn tại!' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Sai mật khẩu!' });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 3. Docs: Lấy danh sách
app.get('/api/docs', authMiddleware, async (req, res) => {
    try {
        const docs = await db.all('SELECT * FROM documents ORDER BY createdAt DESC');
        res.json(docs);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 4. Docs: Thêm mới (Chỉ Admin)
app.post('/api/docs', authMiddleware, adminMiddleware, upload.single('file'), async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const fileUrl = req.file ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}` : null;
        const result = await db.run(
            'INSERT INTO documents (title, description, category, fileUrl, createdBy) VALUES (?, ?, ?, ?, ?)',
            [title, description, category, fileUrl, req.user.id]
        );
        const doc = await db.get('SELECT * FROM documents WHERE _id = ?', [result.lastID]);
        res.status(201).json(doc);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 4.5. Docs: Sửa (Chỉ Admin)
app.put('/api/docs/:id', authMiddleware, adminMiddleware, upload.single('file'), async (req, res) => {
    try {
        const { title, description, category } = req.body;
        let query, params;
        if (req.file) {
            const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
            query = 'UPDATE documents SET title = ?, description = ?, category = ?, fileUrl = ? WHERE _id = ?';
            params = [title, description, category, fileUrl, req.params.id];
        } else {
            query = 'UPDATE documents SET title = ?, description = ?, category = ? WHERE _id = ?';
            params = [title, description, category, req.params.id];
        }
        await db.run(query, params);
        res.json({ message: 'Cập nhật thành công!' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// 5. Docs: Xóa (Chỉ Admin)
app.delete('/api/docs/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await db.run('DELETE FROM documents WHERE _id = ?', [req.params.id]);
        res.json({ message: 'Xóa thành công!' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// Khởi chạy server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
