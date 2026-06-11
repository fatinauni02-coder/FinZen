const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    id: { type: Number },
    title: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true }
});

const budgetSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    budgets: { type: Object, default: {} },
    expenses: { type: [expenseSchema], default: [] }
});

module.exports = mongoose.model('Budget', budgetSchema);