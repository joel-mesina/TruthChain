const nodemailer = require("nodemailer");

async function sendEmail(to, subject, text) {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: `"TruthChain Security" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
        });

        console.log("OTP Email Sent Successfully");

    } catch (error) {
        console.error("Email Error:", error);
        throw new Error("Email sending failed");
    }
}

module.exports = sendEmail;