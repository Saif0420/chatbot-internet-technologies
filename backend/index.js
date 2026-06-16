const express = require("express");
const mongoose = require("mongoose");

const app = express();
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");

app.use(express.json());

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
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});