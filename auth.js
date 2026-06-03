// auth.js
const session = require('express-session');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const usersFilePath = path.join(__dirname, "data", "users.json");

// Baca users dari JSON
function readUsers() {
    try {
        if (!fs.existsSync(usersFilePath)) {
            const dataDir = path.join(__dirname, "data");
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir);
            }
            fs.writeFileSync(usersFilePath, JSON.stringify([], null, 2));
            return [];
        }
        const data = fs.readFileSync(usersFilePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading users:", error);
        return [];
    }
}

function saveUsers(users) {
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
}

// Setup semua auth routes
function setupAuth(app) {
    // Session middleware
    app.use(session({
        secret: 'finzen-secret-key-2026',
        resave: false,
        saveUninitialized: false,
        cookie: { 
            maxAge: 30 * 60 * 1000, // 30 minit
            httpOnly: true 
        }
    }));

    // Middleware untuk check login
    app.use((req, res, next) => {
        res.locals.isLoggedIn = !!req.session.userId;
        res.locals.currentUser = req.session.userId ? {
            id: req.session.userId,
            name: req.session.userName,
            email: req.session.userEmail,
            isAdmin: req.session.isAdmin,
            profilePic: req.session.profilePic
        } : null;
        next();
    });

    // REGISTER - signup
    app.post('/api/register', async (req, res) => {
        const { name, email, password, phone } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters' });
        }
        
        const users = readUsers();
        
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name,
            email,
            password: hashedPassword,
            phone: phone || '',
            joinDate: new Date().toISOString().split('T')[0],
            isAdmin: email === 'admin@finzen.com',
            profilePic: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 50) + 1}.jpg`,
            bio: 'New to FinZen!'
        };
        
        users.push(newUser);
        saveUsers(users);
        
        res.json({ message: 'Registration successful! Please login.' });
    });

    // LOGIN
    app.post('/api/login', async (req, res) => {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        
        const users = readUsers();
        const user = users.find(u => u.email === email);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Untuk dummy data, password semua "password123"
        // Tapi kalau nak check properly:
        let validPassword = false;
        if (password === "password123") {
            validPassword = true;
        } else {
            validPassword = await bcrypt.compare(password, user.password);
        }
        
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Set session
        req.session.userId = user.id;
        req.session.userEmail = user.email;
        req.session.userName = user.name;
        req.session.isAdmin = user.isAdmin || false;
        req.session.profilePic = user.profilePic;
        
        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                profilePic: user.profilePic,
                phone: user.phone,
                joinDate: user.joinDate,
                bio: user.bio
            }
        });
    });

    // LOGOUT
    app.post('/api/logout', (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ error: 'Logout failed' });
            }
            res.json({ message: 'Logged out successfully' });
        });
    });

    // CHECK SESSION
    app.get('/api/session', (req, res) => {
        if (req.session.userId) {
            res.json({
                loggedIn: true,
                user: {
                    id: req.session.userId,
                    name: req.session.userName,
                    email: req.session.userEmail,
                    isAdmin: req.session.isAdmin,
                    profilePic: req.session.profilePic
                }
            });
        } else {
            res.json({ loggedIn: false });
        }
    });

    // GET ALL USERS (untuk admin)
    app.get('/api/users', (req, res) => {
        if (!req.session.isAdmin) {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const users = readUsers();
        const safeUsers = users.map(u => ({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            joinDate: u.joinDate,
            isAdmin: u.isAdmin,
            profilePic: u.profilePic,
            bio: u.bio
        }));
        res.json(safeUsers);
    });

    // GET SINGLE USER PROFILE
    app.get('/api/user/:id', (req, res) => {
        const users = readUsers();
        const user = users.find(u => u.id == req.params.id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            joinDate: user.joinDate,
            profilePic: user.profilePic,
            bio: user.bio
        });
    });

    // UPDATE PROFILE
    app.put('/api/user/:id', async (req, res) => {
        if (req.session.userId != req.params.id && !req.session.isAdmin) {
            return res.status(403).json({ error: 'Not authorized' });
        }
        
        const users = readUsers();
        const userIndex = users.findIndex(u => u.id == req.params.id);
        
        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        const { name, email, phone, bio, password } = req.body;
        
        if (name) users[userIndex].name = name;
        if (email) users[userIndex].email = email;
        if (phone) users[userIndex].phone = phone;
        if (bio) users[userIndex].bio = bio;
        if (password && password.length >= 8) {
            users[userIndex].password = await bcrypt.hash(password, 10);
        }
        
        saveUsers(users);
        
        // Update session
        if (name) req.session.userName = name;
        if (email) req.session.userEmail = email;
        
        res.json({ message: 'Profile updated successfully' });
    });
}

module.exports = { setupAuth };