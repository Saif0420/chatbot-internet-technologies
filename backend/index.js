require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");

const app = express();
const server = http.createServer(app);
const setupSocket = require("./sockets/socketHandler");
setupSocket(server);
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const { notFound, errorHandler } = require("./middleware/error");
const sanitizeInput = require("./middleware/sanitize");
const logger = require("./middleware/logger");

app.use(express.json());
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.urlencoded({ extended: true }));

mongoose.connect("mongodb://127.0.0.1:27017/mydatabase")
.then(() => {
    console.log("MongoDB connected");
})
.catch((err) => {
    console.log("DB connection error:", err);
});


app.get("/", (req, res) => {
    res.send("Server running");
});

app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/settings", settingsRoutes);

app.use(notFound);
app.use(errorHandler);

app.use(logger);
app.use(sanitizeInput);


const PORT = 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});





