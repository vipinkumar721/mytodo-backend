const jwt = require("jsonwebtoken");

const generateToken = (res, userId, name) => {
  // JWT banayein jisme user ki ID payload ke roop mein ho
  const token = jwt.sign({ userId, name }, process.env.JWT_SECRET, {
    expiresIn: "30d", // Token 30 din tak valid rahega
  });

  // Token ko HttpOnly cookie mein set karein
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Production mein HTTPS lazmi hai
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict", // Cross-domain ke liye "none"
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return token;
};

module.exports = generateToken;
