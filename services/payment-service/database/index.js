const createSubscriptionsTable =
  require("./subscriptions");

const createPaymentsTable =
  require("./payments");

const initializeDatabase = async () => {
  await createSubscriptionsTable();
  await createPaymentsTable();
};

module.exports = initializeDatabase;