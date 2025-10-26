const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'alumni', 'recruiter', 'admin'], default: 'student' },
    profile: {
        avatar: String,
        bio: String,
        university: String,
        major: String,
        graduationYear: Number,
        currentPosition: String,
        company: String,
        skills: [String],
        github: String,
        linkedin: String
    },
    careerGoals: [{
        title: String,
        industry: String,
        targetRoles: [String],
        timeline: String,
        status: { type: String, default: 'planning' }
    }],
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
    return await bcrypt.compare(candidatePassword, userPassword);
};

module.exports = mongoose.model('User', userSchema);