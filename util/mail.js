const nodemailer = require("nodemailer");

const businessName = "BSC Cluster Tool";

const sendEmailConfirmationMail = async (_username, _email, _token) => {
    const account = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
        host: "smpt.ethereal.email",
        port: 587,
        secure: false,
        auth: {
            user: account.user,
            pass: account.pass,
        },
    });

    const email = await transporter.sendMail({
        from: '"John Doe" <foo@bar.com>',
        to: _email,
        subject: `${_username}, please verify your account`,
        html:
            `<p>Hello ${_username}</p>` +
            `<p>You registered an account on ${businessName}. ` +
            `Before being able to use your account, you need to verify that this is your email address by clicking here: <a href="bscscan-cluster.xyz/verify/${_token}">verify</a>.</p>` +
            `<p>Kind Regards, ${businessName}</p>`,
    });

    return true;
};

module.exports = { sendEmailConfirmationMail };
