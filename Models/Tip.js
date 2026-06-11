const mongoose = require('mongoose');

const tipSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true },
    content: { type: String, required: true },
    submittedBy: { type: String, default: 'User' },
    createdAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
    status: { type: String, enum: ['pending', 'approved', 'removed'], default: 'pending' }
});

const favouriteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tip', required: true }
});

const Tip = mongoose.model('Tip', tipSchema);
const Favourite = mongoose.model('Favourite', favouriteSchema);

module.exports = { Tip, Favourite };