const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const { router: AdminLoginHandeler } = require("./RouteHandler/AdminLoginHandeler");
const BookingHandler = require("./RouteHandler/BookingHandler");
const ContactHandler = require("./RouteHandler/ContactHandler");
const JobHandler = require("./RouteHandler/Jobhandler");
const ApplicationHandler = require("./RouteHandler/Applicationhandler");

const app = express();

mongoose
  .connect(
  
      "mongodb+srv://sametakbo:sametakbo@cluster0.d8lte.mongodb.net/genzitzone?retryWrites=true&w=majority",
  )
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => console.log("MongoDB error:", err));

app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use("/SingUpAdmin", AdminLoginHandeler);
app.use("/bookings", BookingHandler);
app.use("/contact", ContactHandler);
app.use("/jobs", JobHandler);
app.use("/applications", ApplicationHandler);

app.get("/test", (req, res) =>
  res.json({ status: "OK", time: new Date().toISOString() }),
);

app.use((err, req, res, next) => {
  console.error(err.stack);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err.message || "Server error" });
});

module.exports = app;