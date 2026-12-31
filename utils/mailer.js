const nodemailer = require('nodemailer');

const configurationError = (message) => {
    const error = new Error(message);
    error.code = 'EMAIL_CONFIGURATION_ERROR';
    return error;
};

const escapeHtml = (value) => value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

exports.sendPasswordResetEmail = async (to, resetUrl) => {
    const host = process.env.SMTP_HOST;
    const from = process.env.SMTP_FROM;
    const port = Number(process.env.SMTP_PORT || 587);
    const username = process.env.SMTP_USER;
    const password = process.env.SMTP_PASS;

    if (!host || !from) {
        throw configurationError('SMTP_HOST and SMTP_FROM must be configured to send password reset emails');
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw configurationError('SMTP_PORT must be a valid port number');
    }
    if ((username && !password) || (!username && password)) {
        throw configurationError('SMTP_USER and SMTP_PASS must both be configured when SMTP authentication is used');
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === 'true',
        ...(username ? { auth: { user: username, pass: password } } : {})
    });

    const safeResetUrl = escapeHtml(resetUrl);
    await transporter.sendMail({
        from,
        to,
        subject: 'Reset your password',
        text: `Use this link to reset your password. It expires in 30 minutes:\n\n${resetUrl}\n\nIf you did not request a password reset, you can ignore this email.`,
        html: `<p>Use the link below to reset your password. It expires in 30 minutes.</p><p><a href="${safeResetUrl}">Reset your password</a></p><p>If you did not request a password reset, you can ignore this email.</p>`
    });
};
