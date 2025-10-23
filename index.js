const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const app = express();

app.use(cookieParser());
app.use(express.json());
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'your_secret_key';

// Middleware to authenticate JWT from cookies
function authenticateToken(req, res, next) {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401); // Unauthorized

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403); // Forbidden
        req.user = user;
        next();
    });             
}

// Login route to issue JWT
app.post('/login', (req, res) => {
    const { username } = req.body;
    // In a real application, you would verify username and password
    const user = { name: username };
    const token = jwt.sign(user, SECRET_KEY, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true });
    res.json({ message: 'Logged in successfully' });
});

// Protected route
app.get('/protected', authenticateToken, (req, res) => {
    res.json({ message: `Hello, ${req.user.name}. This is a protected route.` });
});     

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});  