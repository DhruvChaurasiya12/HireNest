const amqp = require("amqplib");

let connection;
let channel;

const EXCHANGE_NAME = "HireNest.events";

const connectRabbitMQ = async () => {
  if (channel) return channel;

  try {
    connection = await amqp.connect(process.env.AMQP_URL);

    connection.on("error", (error) => {
      console.error("RabbitMQ connection error:", error.message);
    });

    connection.on("close", () => {
      console.error("RabbitMQ connection closed");
      connection = null;
      channel = null;
    });

    channel = await connection.createConfirmChannel();

    await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });

    console.log("RabbitMQ connected successfully");

    return channel;
  } catch (error) {
    console.error("RabbitMQ connection failed:", error.message);
    connection = null;
    channel = null;
    throw error;
  }
};

const getChannel = () => {
  if (!channel) {
    throw new Error("RabbitMQ is not connected");
  }

  return channel;
};

module.exports = {
  connectRabbitMQ,
  getChannel,
  EXCHANGE_NAME,
};
