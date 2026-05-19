const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
require("express-async-errors");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const courseRoutes = require("./routes/course.routes");
const enrollmentRoutes = require("./routes/enrollment.routes");
const assignmentRoutes = require("./routes/assignment.routes");
const paymentRoutes = require("./routes/payment.routes");
const progressRoutes = require("./routes/progress.routes");

connectDB();

const app = express();

// Stripe webhook must receive raw body — place BEFORE express.json()
app.use(
  "/api/payments/webhook",
  express.raw({ type: "application/json" })
);

// ─── CORS ────────────────────────────────────────────────────────────────────
// Allow ALL origins in development so localhost, ngrok, etc. all work.
// In production set CLIENT_URL in .env to your exact frontend domain.
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  process.env.CLIENT_URL,
].filter(Boolean); // remove undefined

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, Postman, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // Also allow any ngrok or vercel domain automatically
      if (
        origin.includes("ngrok") ||
        origin.includes("ngrok-free.app") ||
        origin.includes("vercel.app") ||
        origin.includes("railway.app")
      ) {
        return callback(null, true);
      }
      return callback(new Error("CORS: origin not allowed → " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/progress", progressRoutes);

// Health check — open http://localhost:5000/api/health to verify server is up
app.get("/api/health", (req, res) =>
  res.json({ status: "OK", time: new Date().toISOString() })
);

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
