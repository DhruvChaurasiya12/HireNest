const {
  connectRabbitMQ,
  getChannel,
  EXCHANGE_NAME,
} = require("../config/rabbitmq");

const { sendEmail } = require("./emailService");

const QUEUE_NAME = "HireNest.email.notifications";

const startEmailConsumer = async () => {
  const channel = await connectRabbitMQ();

  // Create durable queue
  await channel.assertQueue(QUEUE_NAME, {
    durable: true,
  });

  // Receive only the events this consumer needs
  const eventPatterns = ["application.*", "interview.*", "payment.successful"];

  for (const pattern of eventPatterns) {
    await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, pattern);
  }

  // Process one message at a time
  await channel.prefetch(1);

  await channel.consume(
    QUEUE_NAME,
    async (msg) => {
      if (!msg) return;

      try {
        const event = JSON.parse(msg.content.toString());

        console.log("Received event:", event.eventName);

        await handleEvent(event);

        // Acknowledge only after successful processing
        channel.ack(msg);
      } catch (error) {
        console.error("Event processing failed:", error.message);

        // Requeue for retry for now.
        channel.nack(msg, false, true);
      }
    },
    { noAck: false },
  );

  console.log("Email consumer is listening for events");
};

const handleEvent = async (event) => {
  const { eventName, data } = event;

  switch (eventName) {
    case "application.submitted":
      await sendEmail({
        to: data.email,
        subject: `Application submitted - ${data.jobTitle}`,
        html: `
          <h2>Application Submitted Successfully</h2>
          <p>Hello ${data.name},</p>
          <p>Your application for
          <strong>${data.jobTitle}</strong> has been submitted.</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "application.shortlisted":
      await sendEmail({
        to: data.email,
        subject: `You've been shortlisted - ${data.jobTitle}`,
        html: `
          <h2>Congratulations! You've been shortlisted</h2>
          <p>Hello ${data.name},</p>
          <p>Your application for ${data.jobTitle} has been shortlisted.</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "application.rejected":
      await sendEmail({
        to: data.email,
        subject: `Application update - ${data.jobTitle}`,
        html: `
          <h2>Application Status Update</h2>
          <p>Hello ${data.name},</p>
          <p>Unfortunately, your application for ${data.jobTitle} was not selected.</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "application.selected":
      await sendEmail({
        to: data.email,
        subject: `Congratulations! - ${data.jobTitle}`,
        html: `
          <h2>You've been selected!</h2>
          <p>Hello ${data.name},</p>
          <p>You have been selected for ${data.jobTitle}.</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "interview.invited":
      await sendEmail({
        to: data.email,
        subject: `Interview invitation - ${data.jobTitle}`,
        html: `
          <h2>Interview Invitation</h2>
          <p>Hello ${data.name},</p>
          <p>You have received an interview invitation for ${data.jobTitle}.</p>
          <p>Please log in to HireNest to submit your preferred interview time.</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "interview.scheduled":
      await sendEmail({
        to: data.email,
        subject: `Interview scheduled - ${data.jobTitle}`,
        html: `
          <h2>Your interview is scheduled!</h2>
          <p>Hello ${data.name},</p>
          <p><strong>Position:</strong> ${data.jobTitle}</p>
          <p><strong>Date and time:</strong> ${data.scheduledAt}</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    case "payment.successful":
      await sendEmail({
        to: data.email,
        subject: "HireNest Pro activated",
        html: `
          <h2>Your Pro membership is active!</h2>
          <p>Hello ${data.name},</p>
          <p>Your HireNest Pro membership has been activated.</p>
          <p><strong>Amount:</strong> ₹${data.amount / 100}</p>
          <p><strong>Valid until:</strong> ${data.expiresAt}</p>
          <p>Best regards,<br/>HireNest Team</p>
        `,
      });
      break;

    default:
      throw new Error(`Unsupported event: ${eventName}`);
  }
};

module.exports = startEmailConsumer;
