const db = require("../models");

const Roles = db.roles;

// adding roles
const addRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      throw new Error("Role is required");
    }

    // Check if the role already exists
    const isRoleExist = await Roles.findOne({
      where: { role: role },
    });
    if (isRoleExist) {
      return res.send({ status: "failed", message: "Role already exists" });
    }

    const newRole = await Roles.create({
      role: role,
    });

    res.status(200).json({ success: true, data: newRole });
  } catch (error) {
    console.error("Error adding role:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// getting roles
const getRoles = async (req, res) => {
  try {
    const roles = await Roles.findAll({
      attributes: ['role_id', 'role']
    });
    res.send({ status: 'success', roles }); // Returning as an object with a roles key
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).send('Internal Server Error');
  }
};

const nonDeletableRoles = ['admin', 'super admin', 'speaker', 'mentor', 'student'];

const deleteRole = async (req, res) => {
  try {
    const { role_id } = req.params;
    const role = await Roles.findOne({ where: { role_id } });

    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    if (nonDeletableRoles.includes(role.role.toLowerCase())) {
      return res.status(400).json({ error: 'This role cannot be deleted' });
    }

    await role.destroy();
    res.json({ message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Error deleting role:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  addRole,
  getRoles,
  deleteRole
};