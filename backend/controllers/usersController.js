const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { transporter } = require("../config/emailConfig");
require("dotenv").config();
const Users = db.users;
const Roles = db.roles;
const UserDetails = db.user_details;

const createUser = async (req, res) => {
  const { user_name, user_email, phone, role } = req.body;

  // Check if all required fields are provided
  if (!user_name || !user_email || !phone || !role) {
    return res.status(400).send({ message: "All fields are required" });
  }

  // Validate the phone number format
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).send({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    // Check if the email already exists
    // const existingUser = await Users.findOne({
    //   where: { user_email: user_email },
    // });

    // if (existingUser) {
    //   return res.status(400).send({ message: "Email already exists" });
    // }

    // Get the role ID for 'admin' or 'super admin'
    const selectedRole = await Roles.findOne({
      where: { role: role },
    });

    if (!selectedRole) {
      return res.status(400).send({ message: "Invalid role" });
    }

    // Create a new user without a password
    const newUser = await Users.create({
      user_name: user_name,
      user_email: user_email,
      phone: phone,
      role_id: selectedRole.role_id,
    });

    // Generate a token for password setup
    const token = jwt.sign({ user_id: newUser.user_id }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

    // Create a link for the user to set their password
    const passwordSetupLink = `http://localhost:3000/auth/set-password/${token}`;
    console.log(passwordSetupLink,'ijdifjidfjidfjid', process.env.EMAIL_FROM);

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: user_email,
      subject: 'Set Your Password',
      html: `<p>Hello ${user_name},</p>
             <p>Please click the link below to set your password:</p>
             <a href="${passwordSetupLink}">Set Password</a>`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return res.status(500).send('Error sending email');
      }
      res.send('Password setup link sent');
    });

    // Send a successful response with the created user
    res.status(200).send({
      message: "User created successfully and password setup email sent",
      newUser,
    });
  } catch (error) {
    // Handle errors and send an appropriate response
    console.log(error.message)
    res.status(500).send({ message: "Error saving user data", error });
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

const addStudent = async (req, res) => {
  const {
    user_name,
    user_email,
    phone,
    parents_phone,
    school_id,
    student_class,
    section,
    dob,
    gender,
  } = req.body;

  if (
    !user_name ||
    !user_email ||
    !phone ||
    !parents_phone ||
    !school_id ||
    !student_class ||
    !section ||
    !dob ||
    !gender
  ) {
    return res.status(400).send({ message: "All fields are required" });
  }

  if (!/^\d{10}$/.test(phone) || !/^\d{10}$/.test(parents_phone)) {
    return res
      .status(400)
      .send({ message: "Phone numbers must be exactly 10 digits" });
  }

  try {
    // Find the role_id for the student role
    const studentRole = await Roles.findOne({ where: { role: 'Student' } });

    if (!studentRole) {
      return res.status(500).send({ message: "Student role not found" });
    }

    // Create a new user in the Users table
    const newUser = await Users.create({
      user_name,
      user_email,
      phone,
      parents_phone,
      school_id,
      role_id: studentRole.role_id,
    });

    // Store additional student details in the UserDetails table
    const newUserDetails = await UserDetails.create({
      user_id: newUser.user_id,
      student_class,
      section,
      dob,
      gender,
    });

    // Generate a token for password setup
    const token = jwt.sign({ user_id: newUser.user_id }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

    // Create a link for the user to set their password
    const passwordSetupLink = `http://localhost:3000/auth/set-password/${token}`;
    console.log(passwordSetupLink);

    // Send the password setup email
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: user_email,
      subject: 'Set Your Password',
      html: `<p>Hello, ${user_name}</p>
             <p>Please click the link below to set your password:</p>
             <a href="${passwordSetupLink}">Set Password</a>`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return res.status(500).send('Error sending email');
      }
      res.send('Password reset link sent');
    });

    // Send a successful response
    res.status(200).send({
      message: "Student registered successfully and password setup email sent",
      newUser,
      newUserDetails,
    });
  } catch (error) {
    res.status(500).send({ message: "Error saving student data", error });
  }
};

const addMentorSpeaker = async (req, res) => {
  const {
    user_name,
    user_email,
    user_phone,
    about,
    org_id,
    role_id,
  } = req.body;

  // Check if all required fields are provided
  if (
    !user_name ||
    !user_email ||
    !user_phone ||
    !about ||
    !org_id ||
    !role_id
  ) {
    return res.status(400).send({ message: "All fields are required" });
  }

  // Validate the phone number format
  if (!/^\d{10}$/.test(user_phone)) {
    return res
      .status(400)
      .send({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    // Create a new user
    const newUser = await Users.create({
      user_name: user_name,
      user_email: user_email,
      phone: user_phone,
      role_id: role_id,
    });

    // Store the user_id from Users to UserDetails
    const newUserDetails = await UserDetails.create({
      user_id: newUser.user_id,
      about: about,
      org_id: org_id,
    });
  
    // Generate a token for password setup
    const token = jwt.sign({ user_id: newUser.user_id }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

    // Create a link for the user to set their password
    const passwordSetupLink = `http://localhost:3000/auth/set-password/${token}`;
    console.log(passwordSetupLink);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: user_email,
      subject: 'Set Your Password',
      html: `<p>Hello ${user_name},</p>
             <p>Please click the link below to set your password:</p>
             <a href="${passwordSetupLink}">Set Password</a>`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return res.status(500).send('Error sending email');
      }
      res.send('Password reset link sent');
    });

    // Send a successful response with the created user and user details
    res.status(200).send({
      message: "Mentor/Speaker registered successfully and password setup email sent",
      newUser,
      newUserDetails,
    });
  } catch (error) {
    // Handle errors and send an appropriate response
    res.status(500).send({ message: "Error saving user data", error });
  }
};

const setPassword = async (req, res) => {
  const { password, confirmPassword } = req.body;
  const { token } = req.params;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await Users.findOne({ where: { user_id: decoded.user_id } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Users.update(
      { password: hashedPassword },
      { where: { user_id: user.user_id } }
    );

    return res.status(200).json({ message: "Password set successfully" });
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

const getMentors = async (req, res) => {
  try {
    // First, get the role_id for the "Mentor" role
    const mentorRole = await Roles.findOne({
      where: { role: 'Mentor' },
      attributes: ['role_id'],
    });

    if (!mentorRole) {
      return res.status(404).json({ message: "Mentor role not found" });
    }

    // Use the role_id to find users with that role
    const mentors = await Users.findAll({
      where: { role_id: mentorRole.role_id },
      attributes: ['user_name', 'user_email'],
    });

    res.status(200).json(mentors);
  } catch (error) {
    console.error("Error fetching mentor users:", error);
    res.status(500).json({ message: "Failed to fetch mentor users" });
  }
};

const getSpeakers = async (req, res) => {
  try {
    // First, get the role_id for the "Mentor" role
    const speakerRole = await Roles.findOne({
      where: { role: 'Speaker' },
      attributes: ['role_id'],
    });

    if (!speakerRole) {
      return res.status(404).json({ message: "Speaker role not found" });
    }

    // Use the role_id to find users with that role
    const speakers = await Users.findAll({
      where: { role_id: speakerRole.role_id },
      attributes: ['user_name', 'user_email'],
    });

    res.status(200).json(speakers);
  } catch (error) {
    console.error("Error fetching speaker users:", error);
    res.status(500).json({ message: "Failed to fetch speaker users" });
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
  resetPassword,
  addStudent,
  addMentorSpeaker,
  setPassword,
  getMentors,
  getSpeakers
};
