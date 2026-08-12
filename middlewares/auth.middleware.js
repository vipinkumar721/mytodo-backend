const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");

const protect = async (req, res, next) => {
  let token;

  // Cookie-parser ki madad se hum seedha req.cookies se token nikal sakte hain
  token = req.cookies.token;

  if (token) {
    try {
      // Token ko verify karein (humne userId isme payload banakar daali thi)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Decoded ID se user ko find karein, aur password ko select na karein (-password)
      req.user = await User.findById(decoded.userId).select("-password");

      //Agar token valid hai par user database se delete ho chuka hai
      if (!req.user) {
        return res
          .status(401)
          .json({ message: "Not authorized, user no longer exists" });
      }

      next(); // Agar sab sahi hai, toh aage (controller tak) badhne do
    } catch (error) {
      console.error(error);

      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = { protect };
