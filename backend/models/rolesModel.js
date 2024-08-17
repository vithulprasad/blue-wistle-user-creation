const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, DataTypes) => {
  const Roles = sequelize.define("roles", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    role_id: {
      type: DataTypes.UUID,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
  });

  // Before creating a new entry, generate a UUID for it
  Roles.beforeCreate((role, options) => {
    role.role_id = uuidv4();
  });

  return Roles;
};

