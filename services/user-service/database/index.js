const createApplicantProfilesTable =
    require("./applicantProfiles");

const createRecruiterProfilesTable =
    require("./recruiterProfiles");

const createCompaniesTable =
    require("./companies");

const createApplicantSkillsTable =
    require("./applicantSkills");

const createTables = async () => {
    await createApplicantProfilesTable();
    await createRecruiterProfilesTable();
    await createCompaniesTable();
    await createApplicantSkillsTable();

    console.log("User Service database initialized");
};

module.exports = createTables;