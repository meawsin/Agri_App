// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
    // 1. Get token from the header
    const authHeader = req.header('Authorization');

    // 2. Check if no token is present
    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // 3. Verify the token
        // The header format is "Bearer <token>"
        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'Token format is invalid' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Add user from payload to the request object
        req.user = decoded.user;
        next(); // Move to the next middleware or the route handler
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};