const express = require('express');
const router = express.Router();

// Redirect to home if already logged in
const redirectIfAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    next();
};

// Login page
router.get('/login', redirectIfAuthenticated, (req, res) => {
    res.render('login', {
        title: 'Login - Pathfinder AI',
        error: null,
        user: null
    });
});

// Register page
router.get('/register', redirectIfAuthenticated, (req, res) => {
    res.render('register', {
        title: 'Register - Pathfinder AI',
        error: null,
        user: null
    });
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;