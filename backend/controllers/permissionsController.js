const db = require("../models");
const Permissions = db.permissions;
const Modules = db.modules;
const Roles = db.roles;

const addPermissions = async (req, res) => {
  const { role_id, module_id, write_access } = req.body;
  try {
    if (!role_id || !module_id) {
      return res.status(400).json({
        status: "failed",
        message: "All are required fields",
      });
    }

    const newPermission = await Permissions.create({
      role_id: role_id,
      module_id: module_id,
      write_access: write_access || false,
    });

    return res.status(201).json({
      status: "success",
      message: "Permission added successfully",
      data: newPermission,
    });
  } catch (error) {
    console.error("Error adding permission:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const getPermissions = async (req, res) => {
  const { role_id } = req.params;
  try {
    const permissions = await Permissions.findAll({
      where: {
        role_id: role_id,
        write_access: true
      },
      attributes: ['module_id']
    });

    const moduleIds = permissions.map(permission => permission.module_id);

    if (moduleIds.length === 0) {
      return res.send([]);
    }

    const modules = await Modules.findAll({
      where: {
        module_id: moduleIds
      },
      attributes: ['module_name', 'module_route', 'module_header']
    });

    res.send(modules);

  } catch (error) {
    console.error('Error fetching accessible modules:', error);
    res.status(500).send('Internal Server Error');
  }
};

const getRoleModules = async (req, res) => {
  const { role_id } = req.params;
  try {
    const modules = await Modules.findAll({
      attributes: ['module_id', 'module_name']
    });

    const permissions = await Permissions.findAll({
      where: {
        role_id: role_id
      },
      attributes: ['module_id', 'write_access']
    });

    const permissionsMap = permissions.reduce((acc, permission) => {
      acc[permission.module_id] = permission.write_access;
      return acc;
    }, {});

    const result = modules.map(module => ({
      module_id: module.module_id,
      module_name: module.module_name,
      write_access: permissionsMap[module.module_id] || false
    }));

    res.send({ modules: result });
  } catch (error) {
    console.error('Error fetching role modules:', error);
    res.status(500).send('Internal Server Error');
  }
};

// Add a route for updating the module access
const updateRoleModuleAccess = async (req, res) => {
  const { role_id, module_id } = req.params;
  const { write_access } = req.body;

  try {
    const permission = await Permissions.findOne({
      where: {
        role_id: role_id,
        module_id: module_id
      }
    });

    if (permission) {
      permission.write_access = write_access;
      await permission.save();
    } else {
      await Permissions.create({
        role_id: role_id,
        module_id: module_id,
        write_access: write_access
      });
    }

    res.send({ message: 'Write access updated successfully' });
  } catch (error) {
    console.error('Error updating write access:', error);
    res.status(500).send('Internal Server Error');
  }
};

const getPermissionsByRoleId = async (req, res) => {
  const { role_id } = req.params;
  try {
    const permissions = await Permission.findAll({
      where: { role_id },
      attributes: ['module_id', 'write_access']
    });

    const modules = await Modules.findAll();
    const result = modules.map(module => ({
      ...module.toJSON(),
      write_access: permissions.some(permission => permission.module_id === module.module_id && permission.write_access)
    }));

    res.send(result);
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).send('Internal Server Error');
  }
};

const deletePermissions = async (req, res) => {
  try {
    const { permission_id } = req.params;
    // Find the post by its ID
    const permission = await Permissions.findByPk(permission_id);

    if (!permission) {
      return res
        .status(404)
        .json({ success: false, message: "Permission not found" });
    }
    await permission.destroy();

    return res.status(200).json({
      status: "success",
      message: "Permission deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting permission:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const updatePermissions = async (req, res) => {
  try {
    const { permission_id } = req.params;
    const { role_id, module_id, write_access } = req.body;

    if (!role_id && !role_id && write_access == undefined) {
      return res
        .status(400)
        .json({
          success: false,
          message: "At least one field is required to edit the post",
        });
    }

    const permission = await Permissions.findByPk(permission_id);
    if (!permission) {
      return res.status(404).json({
        status: "failed",
        message: "Permission not found",
      });
    }

    // Update the post data if provided
    if (role_id) {
      permission.role_id = role_id;
    }
    if (module_id) {
      permission.module_id = module_id;
    }
    if (write_access) {
      permission.write_access = write_access;
    }

    await permission.save();

    return res.status(200).json({
      status: "success",
      message: "Permission updated successfully",
      data: permission,
    });
  } catch (error) {
    console.error("Error updating permission:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

const getUserModules = async (req, res) => {
  try {
    const { role_id } = req.params;
    const permissions = await Permissions.findAll({
      where: { role_id, write_access: true },
      include: [
        {
          model: db.modules,
          attributes: ['module_name']
        }
      ]
    });
    const userModules = permissions.map(permission => permission.Modules.module_name);
    res.json({ userModules });
  } catch (error) {
    console.error('Error fetching user modules:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  addPermissions,
  getPermissions,
  getRoleModules,
  updateRoleModuleAccess,
  deletePermissions,
  updatePermissions,
  getUserModules,
  getPermissionsByRoleId
};
