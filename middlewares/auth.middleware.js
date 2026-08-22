const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");

const protect = async (req, res, next) => {
  let token;

  // Cookie-parser
  token = req.cookies.token;

  if (token) {
    try {
      // Token verify
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      
      req.user = await User.findById(decoded.userId).select("-password");

      
      if (!req.user) {
        return res
          .status(401)
          .json({ message: "Not authorized, user no longer exists" });
      }

      next();
    } catch (error) {
      console.error(error);

      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = { protect };
