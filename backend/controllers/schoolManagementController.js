// controllers.js
const db = require("../models");
const OrgMaster = db.org_master;
const OrgBranch = db.org_branch;
const BranchDetails = db.branch_spoc_details;

const addOrgDetails = async (req, res) => {
  const { org_name, spoc_name, spoc_email, spoc_phone } = req.body;

  if (!org_name || !spoc_name || !spoc_email || !spoc_phone) {
    return res.status(400).send({ message: "All fields are required" });
  }

  if (!/^\d{10}$/.test(spoc_phone)) {
    return res.status(400).send({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    const existingEmail = await OrgMaster.findOne({
      where: { spoc_email }
    });
    if (existingEmail) {
      return res.status(400).send({ message: "Email already exists" });
    }

    const existingOrg = await OrgMaster.findOne({ where: { org_name } });
    if (existingOrg) {
      return res.status(400).send({ message: "Organization already exists" });
    }

    const organization = await OrgMaster.create({
      org_name,
      spoc_name,
      spoc_email,
      spoc_phone
    });

    res.status(200).send({
      message: "Form data saved successfully",
      organization
    });
  } catch (error) {
    res.status(500).send({ message: "Error saving form data", error });
  }
};

const addSchoolDetails = async (req, res) => {
  const {
    org_id,
    school_name,
    school_building,
    area,
    landmark,
    state,
    city,
    country,
    pin
  } = req.body;

  if (!org_id || !school_name || !school_building || !area || !landmark || !state || !city || !country || !pin) {
    return res.status(400).send({ message: "All fields are required" });
  }

  if (!/^\d{6}$/.test(pin)) {
    return res.status(400).send({ message: "PIN code must be exactly 6 digits" });
  }

  try {
    const existingSchool = await OrgBranch.findOne({ where: { school_name, school_building } });
    if (existingSchool) {
      return res.status(400).send({ message: "School already exists" });
    }

    const school = await OrgBranch.create({
      org_id,
      school_name,
      school_building,
      area,
      landmark,
      state,
      city,
      country,
      pin
    });

    res.status(200).send({ message: "Form data saved successfully", school });
  } catch (error) {
    res.status(500).send({ message: "Error saving form data", error });
  }
};

const addBranchDetails = async (req, res) => {
  try {
    const { branchDetails } = req.body;

    if (!branchDetails || !Array.isArray(branchDetails)) {
      return res.status(400).json({ error: 'branchDetails should be an array' });
    }

    const branchPromises = branchDetails.map(detail => BranchDetails.create({
      title: detail.title,
      name: detail.name,
      email: detail.email,
      phone: detail.phone,
      branch_id: detail.branch_id
    }));

    await Promise.all(branchPromises);

    res.json({ message: 'Branch details added successfully' });
  } catch (error) {
    console.error('Error adding branch details:', error);
    res.status(500).json({ error: 'Error adding branch details' });
  }
};

const getAllSchoolDetails = async (req, res) => {
  try {
    // Fetch all school details from OrgBranch
    const orgBranches = await OrgBranch.findAll();

    // Create a set of org_ids and school_ids to fetch related data
    const orgIds = orgBranches.map(branch => branch.org_id);
    const schoolIds = orgBranches.map(branch => branch.school_id);

    // Fetch all org details from OrgMaster
    const orgMasters = await OrgMaster.findAll({
      where: {
        org_id: orgIds,
      },
    });

    // Fetch all branch details from BranchDetails
    const branchDetails = await BranchDetails.findAll({
      where: {
        branch_id: schoolIds,
      },
    });

    // Create a map for orgMasters and branchDetails for easy lookup
    const orgMasterMap = orgMasters.reduce((map, org) => {
      map[org.org_id] = org.org_name;
      return map;
    }, {});

    const branchDetailsMap = branchDetails.reduce((map, branch) => {
      if (!map[branch.branch_id]) {
        map[branch.branch_id] = [];
      }
      map[branch.branch_id].push(branch);
      return map;
    }, {});

    // Combine the data
    const result = orgBranches.map(branch => ({
      school_id: branch.school_id,
      org_id: branch.org_id,
      school_name: branch.school_name,
      school_building: branch.school_building,
      area: branch.area,
      landmark: branch.landmark,
      state: branch.state,
      city: branch.city,
      country: branch.country,
      pin: branch.pin,
      org_name: orgMasterMap[branch.org_id] || null,
      branch_spoc_details: branchDetailsMap[branch.school_id] || [],
    }));

    res.json(result);
  } catch (error) {
    console.error('Error fetching school details:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const getOrgDetails = async (req, res) => {
  try {
    const organizationDetails = await OrgMaster.findAll();
    res.status(200).send(organizationDetails);
  } catch (error) {
    res.status(500).send({ message: "Error fetching organizations", error });
  }
};

const getOrgName = async (req, res) => {
  try {
    const organizationDetails = await OrgMaster.findAll({
      attributes: ["org_id", "org_name"]
    });
    res.status(200).send(organizationDetails);
  } catch (error) {
    res.status(500).send({ message: "Error fetching organizations", error });
  }
};

const getSchoolDetails = async (req, res) => {
  try {
    const schoolDetails = await OrgBranch.findAll();
    res.status(200).send(schoolDetails);
  } catch (error) {
    res.status(500).send({ message: "Error retrieving school data", error });
  }
};

const getBranchDetails = async (req, res) => {
  try {
    const branchDetails = await BranchDetails.findAll();
    res.status(200).send(branchDetails);
  } catch (error) {
    res.status(500).send({ message: "Error retrieving branch data", error });
  }
};

const getOrgDetailsById = async (req, res) => {
  try {
    const { org_id } = req.params;
    const orgBranches = await OrgBranch.findAll({
      where: { org_id },
      attributes: ['school_id', 'school_name'], // Only select school_id and school_name
    });

    if (orgBranches.length === 0) {
      return res.status(404).json({ error: "No schools found for this organization" });
    }

    res.json(orgBranches);
  } catch (error) {
    console.error('Error fetching school details:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const getSchoolDetailsById = async (req, res) => {
  try {
    const { school_id } = req.params;

    // Fetch school details by school_id
    const school = await OrgBranch.findOne({ where: { school_id } });

    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }

    // Fetch branch SPOC details for the school
    const branchSpocDetails = await BranchDetails.findAll({
      where: { branch_id: school_id }
    });

    // Prepare the data to be returned
    const schoolDetails = {
      school_id: school.school_id,
      school_name: school.school_name,
      school_building: school.school_building,
      area: school.area,
      landmark: school.landmark,
      state: school.state,
      city: school.city,
      country: school.country,
      pin: school.pin,
      branch_spoc_details: branchSpocDetails || []
    };

    res.json(schoolDetails);
  } catch (error) {
    console.error('Error fetching school details:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  addOrgDetails,
  addSchoolDetails,
  addBranchDetails,
  getOrgDetails,
  getOrgName,
  getSchoolDetails,
  getBranchDetails,
  getAllSchoolDetails,
  getOrgDetailsById,
  getSchoolDetailsById
};
