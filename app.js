const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
require("dotenv").config();
const { setupAuth } = require('./auth');
const goalRouter = require('./goalRouter');

const app = express();
const PORT = 3000;

// ============ IMPORTANT: Body-parser middleware FIRST ============
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static('./'));

// ============ Auth middleware SECOND ============
setupAuth(app);

// ============ MongoDB connection (optional) ============
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/finzen')
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection failed:", err.message));

// File paths
const tipsFilePath = path.join(__dirname, "data", "tips.json");
const goalsFilePath = path.join(__dirname, "data", "goal.json");
const profileFilePath = path.join(__dirname, "data", "profile.json"); 

// Make sure data folder exists
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

// ============ PROFILE API ============
function readProfile() {
    try {
        const data = fs.readFileSync(profileFilePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        const defaultProfile = {
            name: "John Doe",
            email: "john@email.com",
            phone: "012-3456789",
            password: "",
            summary: "Savings: RM10,000 | Active Goals: 4",
            joinDate: new Date().toISOString().split("T")[0]
        };
        fs.writeFileSync(profileFilePath, JSON.stringify(defaultProfile, null, 2));
        return defaultProfile;
    }
}

function saveProfile(profile) {
    fs.writeFileSync(profileFilePath, JSON.stringify(profile, null, 2));
}

app.get("/profile", (req, res) => {
    try {
        const profile = readProfile();
        const { password, ...safeProfile } = profile;
        res.json(safeProfile);
    } catch (error) {
        res.status(500).json({ error: "Failed to read profile" });
    }
});

app.post("/update-profile", (req, res) => {
    try {
        const profile = readProfile();
        const { name, email, phone, password } = req.body;
        
        if (name) profile.name = name;
        if (email) profile.email = email;
        if (phone) profile.phone = phone;
        if (password && password.trim() !== "") profile.password = password;
        
        saveProfile(profile);
        const { password: pwd, ...safeProfile } = profile;
        res.json({ message: "Profile updated successfully", profile: safeProfile });
    } catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
});

app.delete("/user", (req, res) => {
    try {
        const defaultProfile = {
            name: "User",
            email: "",
            phone: "",
            password: "",
            summary: "Savings: RM0 | Active Goals: 0",
            joinDate: new Date().toISOString().split("T")[0]
        };
        saveProfile(defaultProfile);
        res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete account" });
    }
});

// ============ TIPS API ============

// GET all approved tips (for users)
app.get("/api/tips", async (req, res) => {
    try {
        const tips = await Tip.find({ status: 'approved' });
        res.json(tips);
    } catch (error) {
        res.status(500).json({ message: "Failed to read tips." });
    }
});

// GET all tips including pending (for admin)
app.get("/api/tips/all", async (req, res) => {
    try {
        if (!req.session.isAdmin) return res.status(403).json({ message: "Admin access required" });
        const tips = await Tip.find();
        res.json(tips);
    } catch (error) {
        res.status(500).json({ message: "Failed to read tips." });
    }
});

// POST new tip (submitted as pending)
app.post("/api/tips", async (req, res) => {
    try {
        const { title, category, content } = req.body;
        const newTip = new Tip({
            title,
            category,
            content,
            submittedBy: req.session.userName || 'User',
            createdAt: new Date().toISOString().split('T')[0],
            status: 'pending'
        });
        await newTip.save();
        res.json({ message: "Tip submitted successfully! It will appear after admin approval.", tip: newTip });
    } catch (error) {
        res.status(400).json({ message: "Failed to submit tip." });
    }
});

// PATCH update tip status (admin only)
app.patch("/api/tips/:id", async (req, res) => {
    try {
        if (!req.session.isAdmin) return res.status(403).json({ message: "Admin access required" });
        const { status } = req.body;
        const tip = await Tip.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!tip) return res.status(404).json({ message: "Tip not found" });
        res.json({ message: "Tip updated!", tip });
    } catch (error) {
        res.status(500).json({ message: "Failed to update tip." });
    }
});

// GET favourites for logged in user
app.get("/api/tips/favourites", async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: "Unauthorized" });
        const favs = await Favourite.find({ userId: req.session.userId });
        const tipIds = favs.map(f => f.tipId);
        const tips = await Tip.find({ _id: { $in: tipIds } });
        res.json(tips);
    } catch (error) {
        res.status(500).json({ message: "Failed to load favourites." });
    }
});

// POST save favourite
app.post("/api/tips/favourite", async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: "Unauthorized" });
        const { tipId } = req.body;
        const existing = await Favourite.findOne({ userId: req.session.userId, tipId });
        if (existing) return res.status(400).json({ message: "Already saved." });
        await Favourite.create({ userId: req.session.userId, tipId });
        const tip = await Tip.findById(tipId);
        res.json({ message: "Saved!", tip });
    } catch (error) {
        res.status(500).json({ message: "Failed to save favourite." });
    }
});

// DELETE remove favourite
app.delete("/api/tips/favourite/:tipId", async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: "Unauthorized" });
        await Favourite.findOneAndDelete({ userId: req.session.userId, tipId: req.params.tipId });
        res.json({ message: "Removed!" });
    } catch (error) {
        res.status(500).json({ message: "Failed to remove favourite." });
    }
});

// ============ SAVINGS GOALS API (MongoDB) ============
app.use('/api/goals', goalRouter);

// ============ BUDGET API ============
const Budget = require('./models/Budget');
const { Tip, Favourite } = require('./models/Tip');

// GET budget data for a user
app.get('/api/budget/:userId', async (req, res) => {
    try {
        let doc = await Budget.findOne({ userId: req.params.userId });
        if (!doc) doc = await Budget.create({ userId: req.params.userId, budgets: {}, expenses: [] });
        res.json({ budgets: doc.budgets, expenses: doc.expenses });
    } catch (err) {
        res.status(500).json({ error: 'Failed to load budget data' });
    }
});

// PUT (save) budget data for a user
app.put('/api/budget/:userId', async (req, res) => {
    try {
        const { budgets, expenses } = req.body;
        let doc = await Budget.findOne({ userId: req.params.userId });
        if (!doc) {
            doc = new Budget({ userId: req.params.userId, budgets, expenses });
        } else {
            doc.budgets = budgets;
            doc.expenses = expenses;
            doc.markModified('budgets');
        }
        await doc.save();
        res.json({ message: 'Budget saved successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save budget data' });
    }
});

// Start server
app.listen(PORT, function() {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`- Login: http://localhost:${PORT}/login.html`);
});