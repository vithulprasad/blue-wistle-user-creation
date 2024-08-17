const db = require("../models");

const Modules = db.modules;

// adding modules
const addModules = async (req, res) => {
  try {
    const { module_name, module_route, module_header } = req.body;

    if (!module_name) {
      throw new Error("Module name is required");
    }
    const module = await Modules.findOne({
      where: { module_name: module_name },
    });
    if (module) {
      return res.send({ status: "failed", message: "Module already exists" });
    }

    const newModule = await Modules.create({
      module_name: module_name,
      module_route: module_route,
      module_header: module_header
    });

    res.status(200).json({ success: true, data: newModule });
  } catch (error) {
    console.error("Error adding Modules:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// getting a list of modules
const getModules = async (req, res) => {
  try {
    const module = await Modules.findAll({});

    res.status(200).json({ success: true, data: module });
  } catch (error) {
    console.error("Error retrieving modules:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { 
  addModules, 
  getModules 
};
