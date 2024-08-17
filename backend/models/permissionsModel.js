const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, DataTypes) => {
  const Permissions = sequelize.define("permissions", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    permission_id: {
      type: DataTypes.UUID,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
    role_id: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
    module_id: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
    write_access: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
  });

  // Before creating a new entry, generate a UUID for it
  Permissions.beforeCreate((permission, options) => {
    permission.permission_id = uuidv4();
  });
  return Permissions;
};
