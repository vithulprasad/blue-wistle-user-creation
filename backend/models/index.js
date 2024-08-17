const dbConfig = require("../config/dbConfig.js");
const Permissions = require("./permissionsModel.js");
const Modules = require("./modulesModel.js");
const Roles = require("./rolesModel.js");

const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  port: dbConfig.PORT,
  dialect: dbConfig.dialect,
  operatorAliases: false,
});

sequelize
  .authenticate()
  .then(() => {
    console.log("connected..");
  })
  .catch((err) => {
    console.log("Error" + err);
  });

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.org_master = require("./orgMasterModel.js")(
  sequelize,
  DataTypes
);

db.org_branch = require("./orgBranchModel.js")(
  sequelize,
  DataTypes
);

db.branch_spoc_details = require("./branchDetailsModel.js")(
  sequelize,
  DataTypes
);

db.users = require("./usersModel.js")(
  sequelize,
  DataTypes
);

db.permissions = require("./permissionsModel.js")(
  sequelize,
  DataTypes
);

db.modules = require("./modulesModel.js")(
  sequelize,
  DataTypes
);

db.roles = require("./rolesModel.js")(
  sequelize,
  DataTypes
);

db.mentors_speakers_details = require("./mentorsSpeakersDetails.js")(
  sequelize,
  DataTypes
);

db.students = require("./studentsModel.js")(
  sequelize,
  DataTypes
);

Permissions.associate = (models) => {
  Permissions.belongsTo(models.Roles, { as: "role_id" });
  Permissions.belongsTo(models.Modules, { as: "module_id" });
};

Modules.associate = (models) => {
  Modules.hasMany(models.Permissions, { as: "module_id" });
};

Roles.associate = (models) => {
  Roles.hasMany(models.Permissions, { as: 'role_id' });
};

db.sequelize.sync({ force: false }).then(() => {
  console.log("yes re-sync done!");
});

module.exports = db;
