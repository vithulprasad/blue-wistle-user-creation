const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, DataTypes) => {
  const Users = sequelize.define("users", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    school_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: true,
      defaultValue: DataTypes.UUIDV4,
    },
    user_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    user_email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    parents_phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    role_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  });

  // Before creating a new entry, generate a UUID for it
  Users.beforeCreate((user, options) => {
    user.user_id = uuidv4();
  });

  Users.associate = (models) => {
    Users.belongsTo(models.Roles, { as: 'role_id' });
  };

  return Users;
};
