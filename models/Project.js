const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    team: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    skillsRequired: [String],
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    status: { type: String, enum: ['open', 'in-progress', 'completed', 'cancelled'], default: 'open' },
    isSponsored: { type: Boolean, default: false },
    sponsor: { type: String },
    bounty: { type: Number, default: 0 },
    deadline: Date,
    submissions: [{
        student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        submissionUrl: String,
        description: String,
        submittedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['under-review', 'accepted', 'rejected'], default: 'under-review' }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);