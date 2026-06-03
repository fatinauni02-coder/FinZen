const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
require("dotenv").config();
<<<<<<< HEAD
const { setupAuth } = require('./auth');
=======
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f

const app = express();
const PORT = 3000;

<<<<<<< HEAD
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
=======
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Connection failed:", err));
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f

// File paths
const tipsFilePath = path.join(__dirname, "data", "tips.json");
const goalsFilePath = path.join(__dirname, "data", "goal.json");
const profileFilePath = path.join(__dirname, "data", "profile.json"); 

<<<<<<< HEAD
// Make sure data folder exists
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

// ============ PROFILE API ============
=======
// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static('./'));

// ============ PROFILE API ============
// Read profile from JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function readProfile() {
    try {
        const data = fs.readFileSync(profileFilePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
<<<<<<< HEAD
=======
        // If file doesn't exist, create default profile structure
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        const defaultProfile = {
            name: "John Doe",
            email: "john@email.com",
            phone: "012-3456789",
<<<<<<< HEAD
            password: "",
            summary: "Savings: RM10,000 | Active Goals: 4",
            joinDate: new Date().toISOString().split("T")[0]
        };
=======
            password: "", // In production, this should be hashed!
            summary: "Savings: RM10,000 | Active Goals: 4",
            joinDate: new Date().toISOString().split("T")[0]
        };
        
        // Make sure data folder exists
        const dataDir = path.join(__dirname, "data");
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir);
        }
        
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        fs.writeFileSync(profileFilePath, JSON.stringify(defaultProfile, null, 2));
        return defaultProfile;
    }
}

<<<<<<< HEAD
=======
// Save profile into JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function saveProfile(profile) {
    fs.writeFileSync(profileFilePath, JSON.stringify(profile, null, 2));
}

<<<<<<< HEAD
app.get("/profile", (req, res) => {
    try {
        const profile = readProfile();
=======
// Get profile
app.get("/profile", (req, res) => {
    try {
        const profile = readProfile();
        // Don't send password back to client for security
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        const { password, ...safeProfile } = profile;
        res.json(safeProfile);
    } catch (error) {
        res.status(500).json({ error: "Failed to read profile" });
    }
});

<<<<<<< HEAD
=======
// Update profile
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
app.post("/update-profile", (req, res) => {
    try {
        const profile = readProfile();
        const { name, email, phone, password } = req.body;
        
<<<<<<< HEAD
=======
        // Update only the fields that are provided
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        if (name) profile.name = name;
        if (email) profile.email = email;
        if (phone) profile.phone = phone;
        if (password && password.trim() !== "") profile.password = password;
        
        saveProfile(profile);
<<<<<<< HEAD
        const { password: pwd, ...safeProfile } = profile;
        res.json({ message: "Profile updated successfully", profile: safeProfile });
=======
        
        // Return safe profile without password
        const { password: pwd, ...safeProfile } = profile;
        res.json({ 
            message: "Profile updated successfully",
            profile: safeProfile 
        });
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
    } catch (error) {
        res.status(500).json({ error: "Failed to update profile" });
    }
});

<<<<<<< HEAD
app.delete("/user", (req, res) => {
    try {
=======
// Delete user account
app.delete("/user", (req, res) => {
    try {
        // Reset profile to default values instead of deleting
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        const defaultProfile = {
            name: "User",
            email: "",
            phone: "",
            password: "",
            summary: "Savings: RM0 | Active Goals: 0",
            joinDate: new Date().toISOString().split("T")[0]
        };
<<<<<<< HEAD
=======
        
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        saveProfile(defaultProfile);
        res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete account" });
    }
});

// ============ TIPS API ============
<<<<<<< HEAD
=======
// Read tips from JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function readTips() {
    const data = fs.readFileSync(tipsFilePath, "utf8");
    return JSON.parse(data);
}

<<<<<<< HEAD
=======
// Save tips into JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function saveTips(tips) {
    fs.writeFileSync(tipsFilePath, JSON.stringify(tips, null, 2));
}

<<<<<<< HEAD
=======
// Get all financial tips
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
app.get("/api/tips", function(req, res) {
    try {
        const tips = readTips();
        res.json(tips);
    } catch (error) {
        res.status(500).json({ message: "Failed to read tips." });
    }
});

<<<<<<< HEAD
app.post("/api/tips", function(req, res) {
    try {
        const tips = readTips();
=======
// Add new user tip
app.post("/api/tips", function(req, res) {
    try {
        const tips = readTips();

>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        const newTip = {
            id: tips.length > 0 ? tips[tips.length - 1].id + 1 : 1,
            title: req.body.title,
            category: req.body.category,
            content: req.body.content,
<<<<<<< HEAD
            submittedBy: req.session.userName || req.session.userEmail || "User",
            createdAt: new Date().toISOString().split("T")[0]
        };
        tips.push(newTip);
        saveTips(tips);
        res.json({ message: "Tip submitted successfully.", tip: newTip });
=======
            submittedBy: "User",
            createdAt: new Date().toISOString().split("T")[0]
        };

        tips.push(newTip);
        saveTips(tips);

        res.json({
            message: "Tip submitted successfully.",
            tip: newTip
        });
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
    } catch (error) {
        res.status(400).json({ message: "Failed to submit tip." });
    }
});

// ============ SAVINGS GOALS API ============
<<<<<<< HEAD
=======
// Read goals from JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function readGoals() {
    try {
        const data = fs.readFileSync(goalsFilePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
<<<<<<< HEAD
        const defaultData = { goals: [], profile: { userName: "User", joinDate: new Date().toISOString().split("T")[0] } };
=======
        // If file doesn't exist, create default structure
        const defaultData = {
            goals: [],
            profile: {
                userName: "User",
                joinDate: new Date().toISOString().split("T")[0]
            }
        };
        // Make sure data folder exists
        const dataDir = path.join(__dirname, "data");
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir);
        }
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        fs.writeFileSync(goalsFilePath, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

<<<<<<< HEAD
=======
// Save goals into JSON file
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
function saveGoals(data) {
    fs.writeFileSync(goalsFilePath, JSON.stringify(data, null, 2));
}

<<<<<<< HEAD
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
=======
// Get all goals
app.get("/api/goals", (req, res) => {
    try {
        const data = readGoals();
        res.json(data.goals);
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
    } catch (error) {
        res.status(500).json({ error: "Failed to read goals" });
    }
});

<<<<<<< HEAD
=======
// Create new goal
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
app.post("/api/goals", (req, res) => {
    try {
        const data = readGoals();
        const newGoal = { 
            ...req.body, 
<<<<<<< HEAD
            id: generateShortId(),
            userId: req.session.userId || null,
=======
            id: generateShortId(), 
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
            saved: 0 
        };
        data.goals.push(newGoal);
        saveGoals(data);
        res.json(newGoal);
    } catch (error) {
        res.status(500).json({ error: "Failed to create goal" });
    }
});

<<<<<<< HEAD
=======
// Helper function to generate short string IDs (like "eWsD8sN")
function generateShortId() {
    return Math.random().toString(36).substring(2, 9);
}

// Update goal
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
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

<<<<<<< HEAD
app.delete("/api/goals/:id", (req, res) => {
    try {
        const data = readGoals();
        const id = req.params.id;
        data.goals = data.goals.filter(g => String(g.id) !== id);
=======
// Delete goal
app.delete("/api/goals/:id", (req, res) => {
    try {
        const data = readGoals();
        const id = req.params.id;                    // ← keep as string
        data.goals = data.goals.filter(g => String(g.id) !== id);   // ← compare strings
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
        saveGoals(data);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete goal" });
    }
});
	
<<<<<<< HEAD
app.get("/profile-goals", (req, res) => {
=======
app.get("/profile", (req, res) => {
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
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
<<<<<<< HEAD
    console.log(`- Login: http://localhost:${PORT}/login.html`);
    console.log(`\n📝 Default login password: password123`);
    console.log(`👑 Admin email: admin@finzen.com`);
=======
    console.log(`- Profile API: http://localhost:${PORT}/profile`);
    console.log(`- Goals API: http://localhost:${PORT}/goals`);
    console.log(`- Tips API: http://localhost:${PORT}/api/tips`);
>>>>>>> 76c3eeee42712e72c04580d1ce19510500a4465f
});