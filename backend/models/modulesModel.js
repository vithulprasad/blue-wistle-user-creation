const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize, DataTypes) => {
  const Modules = sequelize.define("modules", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    module_id: {
      type: DataTypes.UUID,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
    module_name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
    module_route: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
    module_header: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: true,
        notEmpty: true,
      },
    },
  });

  // Before creating a new entry, generate a UUID for it
  Modules.beforeCreate((module, options) => {
    module.module_id = uuidv4();
  });


  return Modules;
};
