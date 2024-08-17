const jwt = require('jsonwebtoken');
const db = require("../models");

const Users = db.users;

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    return res.status(401).json({ status: 'failed', message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    
    // Retrieve user information from the database
    const user = await Users.findOne({ where: { id: decoded.user_id } });

    if (!user) {
      return res.status(403).json({ status: 'failed', message: 'User not found' });
    }

    req.user = {
      user_id: user.id,
      role_id: user.role_id,
    };
    
    console.log(req.user);

    next();
  } catch (err) {
    return res.status(403).json({ status: 'failed', message: 'Token is not valid' });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    const user = await Users.findByPk(req.user.user_id);
    if (user && user.is_admin) {
      next();
    } else {
      res.status(403).json({ status: 'failed', message: 'Access denied' });
    }
  } catch (error) {
    console.error("Error verifying admin:", error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

module.exports = {
  authenticateToken,
  isAdmin
};