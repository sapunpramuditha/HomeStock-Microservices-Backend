const sendEmailMock = async ({ recipients, subject, body }) => {
  console.log("EMAIL MOCK");
  console.log("FROM:", process.env.EMAIL_FROM || "noreply@homestock.local");
  console.log("TO:", recipients.join(", "));
  console.log("SUBJECT:", subject);
  console.log("BODY:", body);

  return {
    delivered: true,
    recipients
  };
};

module.exports = {
  sendEmailMock
};
