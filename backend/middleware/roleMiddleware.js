const User = require("../models/User");

module.exports = (allowedRoles = []) => {
    return async (req, res, next) => {
        try {
            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            // Check role
            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            // Check professional verification
            if (
                (user.role === "officer" || user.role === "lawyer") &&
                !user.isVerified
            ) {
                return res.status(403).json({
                    message: "Professional not verified"
                });
            }

            // Attach fresh user object if needed
            req.user.role = user.role;
            req.user.isVerified = user.isVerified;

            next();

        } catch (error) {
            return res.status(500).json({
                message: "Server error"
            });
        }
    };
};