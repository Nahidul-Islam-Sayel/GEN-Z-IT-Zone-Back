const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const { router: AdminLoginHandeler } = require("./RouteHandler/AdminLoginHandeler");
const BookingHandler = require("./RouteHandler/Bookinghandler");
const ContactHandler = require("./RouteHandler/ContactHandler");
const JobHandler = require("./RouteHandler/Jobhandler");
const ApplicationHandler = require("./RouteHandler/Applicationhandler");
const AnalyticsHandler = require("./RouteHandler/Analyticshandler");

const app = express();
app.set("trust proxy", true);

mongoose
  .connect(
  
      "mongodb+srv://sametakbo:sametakbo@cluster0.d8lte.mongodb.net/genzitzone?retryWrites=true&w=majority",
  )
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => console.log("MongoDB error:", err));

app.use(express.json({ limit: "1mb" }));
app.use("/uploads", require("express").static(require("path").join(__dirname, "uploads")));
const allowedOrigins = [
  "https://genzitzone.com",
  "https://www.genzitzone.com",
  "http://localhost:5173",
  "https://jolly-blini-8a3f70.netlify.app",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use("/SingUpAdmin", AdminLoginHandeler);
app.use("/bookings", BookingHandler);
app.use("/contact", ContactHandler);
app.use("/jobs", JobHandler);
app.use("/applications", ApplicationHandler);
app.use("/analytics", AnalyticsHandler);

app.get("/test", (req, res) =>
  res.json({ status: "OK", time: new Date().toISOString() }),
);

app.use((err, req, res, next) => {
  console.error(err.stack);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err.message || "Server error" });
});

module.exports = app;