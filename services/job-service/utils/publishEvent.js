const {
  getChannel,
  EXCHANGE_NAME,
} = require("../config/rabbitmq");

const publishEvent = async (eventName, data) => {
  const channel = getChannel();

  const message = {
    eventId: require("crypto").randomUUID(),
    eventName,
    data,
    createdAt: new Date().toISOString(),
  };

  const published = channel.publish(
    EXCHANGE_NAME,
    eventName,
    Buffer.from(JSON.stringify(message)),
    {
      persistent: true,
      contentType: "application/json",
      messageId: message.eventId,
      timestamp: Date.now(),
    }
  );

  if (!published) {
    await new Promise((resolve) => {
      channel.once("drain", resolve);
    });
  }

  await channel.waitForConfirms();

  console.log(`RabbitMQ event published: ${eventName}`);

  return message.eventId;
};

module.exports = publishEvent;