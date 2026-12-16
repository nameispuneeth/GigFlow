const jwt = require("jsonwebtoken");

function authMiddleWare(req, res, next) {
    try {
        const encryptedEmail = req.cookies.email;
        if (!encryptedEmail) {
            return res.status(401).json({
                status: "error",
                error: "Session Expired"
            });
        }
        const decoded = jwt.verify(encryptedEmail, process.env.secretCode);
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ status: "error", error: "Session Expired" });
    }
}

module.exports = authMiddleWare;
