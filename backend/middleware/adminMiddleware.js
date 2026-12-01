const adminMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== "admin" || req.user.adminVerified !== true) {
        return res.status(403).json({
            message: "Admin secret verification required. You are currently in Customer mode."
        });
    }

    next();
};

module.exports = adminMiddleware;
