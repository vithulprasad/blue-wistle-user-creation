const e = require("express");
const db = require("../models");
const Permissions = db.permissions;
const Roles = db.roles;
const Modules = db.modules;

const checkPermission = (moduleName, accessType) => {
  return async (req, res, next) => {
    try {
      const userRoleId = req.user.role_id; // Assuming req.user contains the decoded token info

      if (!userRoleId) {
        return res.status(400).json({ message: "Role ID is missing" });
      }

      // Fetch the user's role
      const role = await Roles.findOne({ where: { role_id: userRoleId } });

      // Allow Super Admin to access all routes
      if (role.role.toLowerCase() === "super admin") {
        return next();
      }

      // Fetch the module by name
      const module = await Modules.findOne({ where: { module_name: moduleName } });

      if (!module) {
        return res.status(404).json({ message: "Module not found" });
      }

      // Check if the user has the required permission
      const permission = await Permissions.findOne({
        where: {
          role_id: userRoleId,
          module_id: module.module_id,
          [accessType]: true, // Check for read or write access
        },
      });

      if (permission) {
        return next();
      } else {
        return res.status(403).json({ message: "Access denied" });
      }
    } catch (error) {
      console.error("Error in permission check middleware:", error.toString());
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};

module.exports = {checkPermission};
