const jwt = require('jsonwebtoken');
const crypto = require('crypto');

function getAdminCredentials() {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';
    if (!email || !password) {
        throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured in the deployment environment.');
    }
    return { email, password };
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        const admin = getAdminCredentials();
        const suppliedEmail = String(email).trim().toLowerCase();
        const suppliedPassword = String(password);

        // Constant-time password comparison after checking equal byte lengths.
        const expected = Buffer.from(admin.password);
        const supplied = Buffer.from(suppliedPassword);
        const passwordMatches = expected.length === supplied.length &&
            crypto.timingSafeEqual(expected, supplied);

        if (suppliedEmail !== admin.email || !passwordMatches) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { email: admin.email, name: 'Admin', role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({
            success: true,
            message: 'Logged in successfully',
            token,
            user: { email: admin.email, name: 'Admin' }
        });
    } catch (err) {
        console.error('Login configuration error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Login is not configured. Please contact the administrator.'
        });
    }
};

// Public registration is intentionally disabled: this deployment uses one admin account.
exports.signup = async (req, res) => {
    return res.status(403).json({
        success: false,
        message: 'Public registration is disabled.'
    });
};

exports.forgotPassword = async (req, res) => {
    return res.status(501).json({
        success: false,
        message: 'Password reset is not enabled. Ask the administrator to update the Render environment variable.'
    });
};
