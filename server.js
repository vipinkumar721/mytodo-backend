require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");
const cookieParser = require("cookie-parser");
const userRouter = require("./routes/user.routes.js");
const todoRoutes = require("./routes/todo.routes.js");
const { notFound, errorHandler } = require("./middlewares/error.middleware.js");
const app = express();
const dns = require("dns"); // 👈 1. DNS module import kiya

// 👈 2. Aapka DNS bypass code (Database connect hone se pehle lagana hai)
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
}


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// server.js
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// app.get("/", (req, res) => {
//   res.send("API is Listening...");
// });

app.use("/api/users", userRouter);
app.use("/api/todos", todoRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 8000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port => ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("Database connection failed =>", err);
  });
