const express = require('express');
const router = express.Router();

// Authentication middleware
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    next();
};

// Home page
router.get('/', (req, res) => {
    res.render('index', {
        title: 'Pathfinder AI - Smart Career Pathing',
        user: req.session.user || null
    });
});

// Dashboard
router.get('/dashboard', requireAuth, (req, res) => {
    res.render('dashboard', {
        title: 'Dashboard - Pathfinder AI',
        user: req.session.user
    });
});

// Career Path
router.get('/career-path', requireAuth, (req, res) => {
    res.render('career-path', {
        title: 'Career Path - Pathfinder AI',
        user: req.session.user
    });
});

// Skill Builder
router.get('/skill-builder', requireAuth, (req, res) => {
    res.render('skill-builder', {
        title: 'Skill Builder - Pathfinder AI',
        user: req.session.user
    });
});

// Projects
router.get('/projects', requireAuth, (req, res) => {
    res.render('projects', {
        title: 'Projects - Pathfinder AI',
        user: req.session.user
    });
});

// Mock Interview
router.get('/mock-interview', requireAuth, (req, res) => {
    res.render('mock-interview', {
        title: 'Mock Interview - Pathfinder AI',
        user: req.session.user
    });
});

// Talent Scout
router.get('/talent-scout', requireAuth, (req, res) => {
    res.render('talent-scout', {
        title: 'Talent Scout - Pathfinder AI',
        user: req.session.user
    });
});

// Community
router.get('/community', requireAuth, (req, res) => {
    res.render('community', {
        title: 'Community - Pathfinder AI',
        user: req.session.user
    });
});

// Jobs
router.get('/jobs', requireAuth, (req, res) => {
    res.render('jobs', {
        title: 'Job Board - Pathfinder AI',
        user: req.session.user
    });
});

// Alumni Network
router.get('/alumni', requireAuth, (req, res) => {
    res.render('alumni', {
        title: 'Alumni Network - Pathfinder AI',
        user: req.session.user
    });
});

// Profile
router.get('/profile', requireAuth, (req, res) => {
    res.render('profile', {
        title: 'My Profile - Pathfinder AI',
        user: req.session.user
    });
});

module.exports = router;