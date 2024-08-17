const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { transporter } = require("../config/emailConfig");
require("dotenv").config();

const Users = db.users;
const Roles = db.roles;

const createUser = async (req, res) => {
  const { user_name, user_email, password, role, phone, parents_phone } = req.body;
  try {
    const user = await Users.findOne({
      where: { user_email: user_email },
    });

    if (user) {
      return res.send({ status: "failed", message: "Email already exists" });
    }
    // if (!user_name || !user_email || !password || !role) {
    //   return res.send({ status: "failed", message: "All fields are required" });
    // }

    const selectedRole = await Roles.findOne({
      where: { role: role },
    });

    if (!selectedRole) {
      return res.send({ status: "failed", message: "Invalid role" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await Users.create({
      user_name: user_name,
      user_email: user_email,
      password: hashedPassword,
      role_id: selectedRole.role_id,
      phone: phone, 
      parents_phone: parents_phone
    });

    // Generate JWT token
    const token = jwt.sign(
      { user_id: newUser.id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "5d" }
    );

    // Send success response with user data and token
    res.send({
      status: "success",
      message: "User created successfully",
      data: newUser,
      token: token,
      role_id: newUser.role_id
    });
  } catch (error) {
    // Handle any errors
    console.error("Error registering user:", error);
    res.status(500).send({ status: "error", message: "Internal server error" });
  }
};

// Login user
const userLogin = async (req, res) => {
  const { user_email, password } = req.body;

  try {
    if (!user_email || !password) {
      return res.send({ status: "failed", message: "All fields are required" });
    }

    const user = await Users.findOne({
      where: { user_email: user_email },
    });

    if (!user) {
      return res.send({
        status: "failed",
        message: "You are not a registered user",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = jwt.sign({ user_id: user.id }, process.env.JWT_SECRET_KEY, {
        expiresIn: "5d",
      });

      return res.send({
        status: "success",
        message: "Login Success",
        user_id: user.user_id,
        role_id: user.role_id,
        token: token,
      });
    } else {
      return res.send({
        status: "failed",
        message: "Email or Password does not match",
      });
    }
  } catch (error) {
    console.error("Error logging in:", error);
    return res.send({ status: "failed", message: "Unable to login" });
  }
};

// get user
const getUser = async (req, res) => {
  const token = req.headers["authorization"]?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    // Verify and decode the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // Get the user ID from the token
    const userId = decoded.user_id;

    // Fetch the user details from the database
    const user = await Users.findOne({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Fetch the role details using the role_id
    const role = await Roles.findOne({
      where: { role_id: user.role_id }
    });

    if (!role) {
      return res.status(404).json({ error: "Role not found" });
    }

    return res.status(200).json({
      user_id: user.user_id,
      user_name: user.user_name,
      user_email: user.user_email,
      role: role.role // Access the role name
    });
  } catch (error) {
    console.error("Error retrieving user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// get all users
const getAllUsers = async (req, res) => {
  try {
    // Fetch all users from the Users table
    const users = await Users.findAll();

    // Extract unique role_ids from the users
    const roleIds = [...new Set(users.map(user => user.role_id))];

    // Fetch all roles from the Roles table
    const roles = await Roles.findAll({
      where: {
        role_id: roleIds,
      },
    });

    // Create a map for roles for easy lookup
    const rolesMap = roles.reduce((map, role) => {
      map[role.role_id] = role.role;
      return map;
    }, {});

    // Combine the user data with their role names
    const result = users.map(user => ({
      user_id: user.user_id,
      user_name: user.user_name,
      user_email: user.user_email,
      role: rolesMap[user.role_id] || null,
    }));

    res.status(200).json(result);
  } catch (error) {
    console.error("Error retrieving users:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const updateUser = async (req, res) => {
  const { user_id } = req.params;
  const { name, email, role } = req.body;

  try {
    const user = await Users.findOne({ where: { user_id: user_id } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;

    await user.save();

    return res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// delete user
const deleteUser = async (req, res) => {
  const { user_id } = req.params;

  try {
    const user = await Users.findOne({ where: { user_id: user_id } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete associated permissions
    await user.setPermissions([]);

    // Delete user
    await user.destroy();

    return res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Reset password by sending email
const sentResetPasswordEmail = async (req, res) => {
  const { user_email } = req.body;
  const user = await Users.findOne({ where: { user_email } });
  if (!user) {
    return res.status(404).send('User not found');
  }

  const token = jwt.sign({ user_id: user.user_id }, process.env.JWT_SECRET_KEY, { expiresIn: '5m' });

  const resetLink = `http://localhost:3000/auth/reset-password/${token}`;
  console.log(resetLink);
  

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.user_email,
    subject: 'Password Reset',
    text: `Click the following link to reset your password: ${resetLink}`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return res.status(500).send('Error sending email');
    }
    res.send('Password reset link sent');
  });
};

const resetPassword = async (req, res) => {
  const { password, confirmPassword } = req.body;
  const { token } = req.params;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await Users.findOne({ where: { user_id: decoded.user_id } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Users.update(
      { password: hashedPassword },
      { where: { user_id: user.user_id } }
    );

    return res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

module.exports = {
  createUser,
  userLogin,
  getUser,
  getAllUsers,
  updateUser,
  deleteUser,
  sentResetPasswordEmail,
  resetPassword
};
