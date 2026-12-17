const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const register = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user) return res.send({ status: "error", error: "Email Exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const created = await User.create({ email, name, password: hashedPassword });
        if (!created) return res.send({ status: "error", error: "Network Issues" });

        return res.send({ status: "ok" });
    } catch (e) {
        return res.send({ status: "error", error: "Network Issues" });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.send({ status: "error", error: "User Doesnt Exist" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.send({ status: "error", error: "Invalid Credintials" });

        const encryptedEmail = jwt.sign({ email }, process.env.secretCode);
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("email", encryptedEmail, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000
        });
        return res.send({ status: "ok" });
    } catch (e) {
        return res.send({ status: "error", error: "Network Issues" });
    }
};

const getUserDetails = async (req, res) => {
    const email = req.user.email;
    try {
        const user = await User.findOne({ email });
        return res.send({ status: "ok", name: user.name });
    } catch (e) {
        return res.send({ status: "error" });
    }
};

const logout = (req, res) => {
    res.clearCookie("email");
    return res.send("Cookie has been deleted successfully");
};

const googleLogin = async (req, res) => {
    const { credential } = req.body;
    if (!credential) {
        return res.status(400).json({ status: "error", error: "Google credential is required" });
    }

    try {
        const verifyRes = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );
        const payload = await verifyRes.json();

        if (!verifyRes.ok || payload.email_verified !== "true" || !payload.email) {
            return res.status(401).json({ status: "error", error: "Invalid Google token" });
        }

        if (process.env.GOOGLE_CLIENT_ID && payload.aud !== process.env.GOOGLE_CLIENT_ID) {
            return res.status(401).json({ status: "error", error: "Google Client ID mismatch" });
        }

        let user = await User.findOne({ email: payload.email });
        if (!user) {
            user = await User.create({
                name: payload.name || payload.email.split("@")[0],
                email: payload.email,
                authProvider: "google",
                avatar: payload.picture || ""
            });
        }

        const encryptedEmail = jwt.sign({ email: user.email }, process.env.secretCode);
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("email", encryptedEmail, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000
        });
        return res.json({ status: "ok" });
    } catch (e) {
        return res.status(500).json({ status: "error", error: "Google authentication failed" });
    }
};

module.exports = {
    register,
    login,
    googleLogin,
    getUserDetails,
    logout
};
