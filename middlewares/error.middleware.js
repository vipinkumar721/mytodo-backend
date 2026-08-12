// middlewares/errorMiddleware.js

// Agar koi aisi route hit hoti hai jo exist nahi karti (404 Not Found)
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Error ko next middleware mein pass kar do
};

// Global Error Handler (Saare errors yahan aakar catch honge)
const errorHandler = (err, req, res, next) => {
  // Agar status code 200 hai (jo ki nahi hona chahiye error ke case mein) toh 500 set karo
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Mongoose bad ObjectId error (CastError) handling
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found";
  }

  res.status(statusCode).json({
    message: message,
    // Stack trace sirf development mode mein dikhayein, production mein nahi (security reason)
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };
