// auth.js
const session = require('express-session');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');
const { Favourite } = require('./models/Tip');

function setupAuth(app) {
    // Session middleware
    app.use(session({
        secret: 'finzen-secret-key-2026',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 30 * 60 * 1000,
            httpOnly: true
        }
    }));

    // Middleware to expose login state to all routes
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

    // REGISTER
    app.post('/api/register', async (req, res) => {
        try {
            const { name, email, password, phone } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({ error: 'All fields are required' });
            }

            if (password.length < 8) {
                return res.status(400).json({ error: 'Password must be at least 8 characters' });
            }

            const existing = await User.findOne({ email });
            if (existing) {
                return res.status(400).json({ error: 'Email already registered' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                name,
                email,
                password: hashedPassword,
                phone: phone || '',
                isAdmin: false,
                profilePic: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 50) + 1}.jpg`
            });

            await newUser.save();
            res.json({ message: 'Registration successful! Please login.' });

        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ error: 'Registration failed' });
        }
    });

    // LOGIN
    app.post('/api/login', async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password required' });
            }

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            req.session.userId = user._id;
            req.session.userEmail = user.email;
            req.session.userName = user.name;
            req.session.isAdmin = user.isAdmin || false;
            req.session.profilePic = user.profilePic;

            res.json({
                message: 'Login successful',
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    isAdmin: user.isAdmin,
                    profilePic: user.profilePic,
                    phone: user.phone,
                    joinDate: user.joinDate,
                    bio: user.bio
                }
            });

        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Login failed' });
        }
    });

    // LOGOUT
    app.post('/api/logout', (req, res) => {
        req.session.destroy((err) => {
            if (err) return res.status(500).json({ error: 'Logout failed' });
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

    // GET ALL USERS (admin only)
    app.get('/api/users', async (req, res) => {
        try {
            if (!req.session.isAdmin) {
                return res.status(403).json({ error: 'Admin access required' });
            }
            const users = await User.find({}, '-password');
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch users' });
        }
    });

    // GET SINGLE USER
    app.get('/api/user/:id', async (req, res) => {
        try {
            const user = await User.findById(req.params.id, '-password');
            if (!user) return res.status(404).json({ error: 'User not found' });
            res.json(user);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch user' });
        }
    });

    // UPDATE USER PROFILE
    app.put('/api/user/:id', async (req, res) => {
        try {
            if (String(req.session.userId) !== req.params.id && !req.session.isAdmin) {
                return res.status(403).json({ error: 'Not authorized' });
            }

            const { name, email, phone, bio, password, profilePic } = req.body;
            const updates = {};

            if (name) updates.name = name;
            if (email) updates.email = email;
            if (phone) updates.phone = phone;
            if (bio) updates.bio = bio;
            if (profilePic) updates.profilePic = profilePic;
            if (password && password.length >= 8) {
                updates.password = await bcrypt.hash(password, 10);
            }

            const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
            console.log('Profile update for', req.params.id, '- Updates:', updates);
            console.log('Updated user profilePic:', updatedUser ? updatedUser.profilePic : 'USER NOT FOUND');

            if (name) req.session.userName = name;
            if (email) req.session.userEmail = email;

            res.json({ message: 'Profile updated successfully', user: updatedUser });
        } catch (error) {
            res.status(500).json({ error: 'Failed to update profile' });
        }
    });

    // DELETE USER (admin or own account) — cascades to all related data
    app.delete('/api/user/:id', async (req, res) => {
        try {
            const isOwnAccount = String(req.session.userId) === req.params.id;
            if (!req.session.isAdmin && !isOwnAccount) {
                return res.status(403).json({ error: 'Not authorized' });
            }

            const userId = req.params.id;

            await User.findByIdAndDelete(userId);
            await Budget.findOneAndDelete({ userId });
            await Goal.deleteMany({ userId });
            await Favourite.deleteMany({ userId });

            if (isOwnAccount) {
                req.session.destroy(() => {});
            }

            res.json({ message: 'User and all related data deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete user' });
        }
    });
}

module.exports = { setupAuth };