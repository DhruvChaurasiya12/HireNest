const createUsersTable = require("./users");
const createEmailVerificationsTable = require("./emailVerifications");
const createPasswordResetsTable = require("./passwordResets");

const createTables = async () => {
    try {
        await createUsersTable();
        await createEmailVerificationsTable();
        await createPasswordResetsTable();

        console.log("Auth database tables initialized successfully");
    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};

module.exports = createTables;