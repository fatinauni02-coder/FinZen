const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name:       { type: String, required: true },
    email:      { type: String, required: true, unique: true },
    password:   { type: String, required: true },
    phone:      { type: String, default: '' },
    joinDate:   { type: String, default: () => new Date().toISOString().split('T')[0] },
    isAdmin:    { type: Boolean, default: false },
    profilePic: { type: String, default: '' },
    bio:        { type: String, default: 'New to FinZen!' }
});

module.exports = mongoose.model('User', userSchema);