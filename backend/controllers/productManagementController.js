const db = require("../models");
const mentorsSpeakersDetails = db.mentors_speakers_details;
const Students = db.students;
const bcrypt = require("bcrypt");

const addMentorSpeakerDetails = async (req, res) => {
  const {
    ms_user_name,
    ms_user_email,
    ms_user_phone,
    ms_about,
    org_id,
    designation_id,
  } = req.body;

  if (
    !ms_user_name ||
    !ms_user_email ||
    !ms_user_phone ||
    !ms_about ||
    !org_id ||
    !designation_id
  ) {
    return res.status(400).send({ message: "All fields are required" });
  }

  if (!/^\d{10}$/.test(ms_user_phone)) {
    return res
      .status(400)
      .send({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    // const existingEmail = await mentorsSpeakersDetails.findOne({
    //   where: { spoc_email },
    // });
    // if (existingEmail) {
    //   return res.status(400).send({ message: "Email already exists" });
    // }

    const mentors_speakers_data = await mentorsSpeakersDetails.create({
      ms_user_name,
      ms_user_email,
      ms_user_phone,
      ms_about,
      org_id,
      designation_id,
    });

    res.status(200).send({
      message: "Form data saved successfully",
      mentors_speakers_data,
    });
  } catch (error) {
    res.status(500).send({ message: "Error saving form data", error });
  }
};

const addStudentDetails = async (req, res) => {
  const {
    student_email,
    student_phone,
    password,
    school_id,
    student_class,
    student_section,
    student_dob,
    student_gender,
  } = req.body;

  if (
    !student_email ||
    !student_phone ||
    !password ||
    !school_id ||
    !student_class ||
    !student_section ||
    !student_dob ||
    !student_gender
  ) {
    return res.status(400).send({ message: "All fields are required" });
  }

  if (!/^\d{10}$/.test(student_phone)) {
    return res
      .status(400)
      .send({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const student_data = await Students.create({
      student_email,
      student_phone,
      password: hashedPassword,
      school_id,
      student_class,
      student_section,
      student_dob,
      student_gender,
    });

    res.status(200).send({
      message: "Form data saved successfully",
      student_data,
    });
  } catch (error) {
    res.status(500).send({ message: "Error saving form data", error });
  }
};

module.exports = {
  addMentorSpeakerDetails,
  addStudentDetails,
};
