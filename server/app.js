require("dotenv").config();

const express = require("express");

const app = express();
const http = require("http");

const server = http.createServer(app);


const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const sendNotification = require("./service/notification");

// const firebaseRoute = require("./routes/firebaseRoute")
const firebaseRoute = require("./routes/firebaseRoute");

app.use(
    cors({
        origin: [process.env.FRONT_END_PORT, process.env.FRONT_END_PORT1],
        credentials: true,
    })
);
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(express.static("public"));

app.use("/api/firebase",firebaseRoute)

// app.post('/send-notification', (req, res) => {
//     const { token, title, body } = req.body;

//     if (token && title && body) {
//         sendNotification(token, title, body);
//         res.status(200).send("Notification sent successfully");
//     } else {
//         res.status(400).send("Missing token, title, or body");
//     }
// });



// Server startup
const PORT = process.env.PORT || 5005;
server.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    //   await connectDb();
});