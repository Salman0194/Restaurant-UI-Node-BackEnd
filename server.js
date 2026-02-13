require("dotenv").config();

const express = require("express");
const cors = require("cors"); // ✅ ADD THIS
const app = express();

// ✅ ADD CORS MIDDLEWARE (MUST BE BEFORE ROUTES)
app.use(cors({
  origin: "http://localhost:5173", // React (Vite)
  credentials: true
}));

// Middleware
app.use(express.json());

// 🔹 Import routes
const authRoutes = require("./routes/authRoutes");

// 🔹 Use routes
app.use("/api/auth", authRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Backend API is running 🚀" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Backend server started on http://localhost:${PORT}`);
});

const menuItemRoutes = require("./routes/menuItemroutes");

app.use("/api/menu", menuItemRoutes);

const categoryRoutes = require("./routes/categoryRoutes");

app.use("/api/categories", categoryRoutes);

const orderRoutes = require("./routes/orderRoutes"); 

app.use("/api/orders", orderRoutes); //

const cookieParser = require("cookie-parser");
app.use(cookieParser());

app.use("/uploads", express.static("uploads"));