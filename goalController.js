const Goal = require('./models/Goal');

exports.fetchAll = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });
        const goals = await Goal.find({ userId: userId });
        res.status(200).json(goals);
    } catch (error) {
        console.error('Failed to read goals:', error);
        res.status(500).json({ error: 'Failed to read goals from MongoDB' });
    }
}

exports.create = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });
        const { name, deadline, target, category, type } = req.body;
        const goal = new Goal({ userId, name, deadline, target, category, type, saved: 0 });
        const result = await goal.save();
        if (result) return res.status(201).json({ data: result, message: 'Successfully created!' });
        return res.status(400).json({ error: 'Invalid data' });
    } catch (error) {
        console.error('Failed to create goal:', error);
        res.status(500).json({ error: 'Failed to create goal' });
    }
}

exports.delete = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });
        const result = await Goal.findOneAndDelete({ _id: req.params.id, userId: userId });
        if (result) return res.status(200).json({ message: 'Successfully deleted!' });
        return res.status(404).json({ error: 'Goal not found' });
    } catch (error) {
        console.error('Failed to delete goal:', error);
        res.status(500).json({ error: 'Failed to delete goal' });
    }
}

exports.update = async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });
        const { name, deadline, target, category, type, saved } = req.body;
        let updated = {};
        if (name !== undefined) updated.name = name;
        if (deadline !== undefined) updated.deadline = deadline;
        if (target !== undefined) updated.target = target;
        if (category !== undefined) updated.category = category;
        if (type !== undefined) updated.type = type;
        if (saved !== undefined) updated.saved = saved;
        const result = await Goal.findOneAndUpdate(
            { _id: req.params.id, userId: userId },
            { $set: updated },
            { new: true, runValidators: true }
        );
        if (result) return res.status(200).json({ data: result, message: 'Successfully updated!' });
        return res.status(404).json({ error: 'Goal not found' });
    } catch (error) {
        console.error('Failed to update goal:', error);
        res.status(500).json({ error: 'Failed to update goal' });
    }
}