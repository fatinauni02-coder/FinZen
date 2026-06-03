const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
require("dotenv").config();
const { setupAuth } = require('./auth');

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
function readTips() {
    const data = fs.readFileSync(tipsFilePath, "utf8");
    return JSON.parse(data);
}

function saveTips(tips) {
    fs.writeFileSync(tipsFilePath, JSON.stringify(tips, null, 2));
}

app.get("/api/tips", function(req, res) {
    try {
        const tips = readTips();
        res.json(tips);
    } catch (error) {
        res.status(500).json({ message: "Failed to read tips." });
    }
});

app.post("/api/tips", function(req, res) {
    try {
        const tips = readTips();
        const newTip = {
            id: tips.length > 0 ? tips[tips.length - 1].id + 1 : 1,
            title: req.body.title,
            category: req.body.category,
            content: req.body.content,
            submittedBy: req.session.userName || req.session.userEmail || "User",
            createdAt: new Date().toISOString().split("T")[0]
        };
        tips.push(newTip);
        saveTips(tips);
        res.json({ message: "Tip submitted successfully.", tip: newTip });
    } catch (error) {
        res.status(400).json({ message: "Failed to submit tip." });
    }
});

// ============ SAVINGS GOALS API ============
function readGoals() {
    try {
        const data = fs.readFileSync(goalsFilePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        const defaultData = { goals: [], profile: { userName: "User", joinDate: new Date().toISOString().split("T")[0] } };
        fs.writeFileSync(goalsFilePath, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

function saveGoals(data) {
    fs.writeFileSync(goalsFilePath, JSON.stringify(data, null, 2));
}

function generateShortId() {
    return Math.random().toString(36).substring(2, 9);
}

app.get("/api/goals", (req, res) => {
    try {
        const data = readGoals();
        if (req.session.userId) {
            const userGoals = data.goals.filter(g => g.userId === req.session.userId);
            res.json(userGoals);
        } else {
            res.json(data.goals);
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to read goals" });
    }
});

app.post("/api/goals", (req, res) => {
    try {
        const data = readGoals();
        const newGoal = { 
            ...req.body, 
            id: generateShortId(),
            userId: req.session.userId || null,
            saved: 0 
        };
        data.goals.push(newGoal);
        saveGoals(data);
        res.json(newGoal);
    } catch (error) {
        res.status(500).json({ error: "Failed to create goal" });
    }
});

app.patch("/api/goals/:id", (req, res) => {
    try {
        const data = readGoals();
        const id = req.params.id;                   
        const goalIndex = data.goals.findIndex(g => String(g.id) === id);  
        
        if (goalIndex !== -1) {
            data.goals[goalIndex] = { ...data.goals[goalIndex], ...req.body };
            saveGoals(data);
            res.json(data.goals[goalIndex]);
        } else {
            res.status(404).json({ error: "Goal not found" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to update goal" });
    }
});

app.delete("/api/goals/:id", (req, res) => {
    try {
        const data = readGoals();
        const id = req.params.id;
        data.goals = data.goals.filter(g => String(g.id) !== id);
        saveGoals(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete goal" });
    }
});
	
app.get("/profile-goals", (req, res) => {
    try {
        const data = readGoals();
        res.json(data.profile);
    } catch (error) {
        res.status(500).json({ error: "Failed to read profile" });
    }
});

// Start server
app.listen(PORT, function() {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`- Login: http://localhost:${PORT}/login.html`);
    console.log(`\n📝 Default login password: password123`);
    console.log(`👑 Admin email: admin@finzen.com`);
});