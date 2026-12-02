require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const pool = require("./config/dbConfig");
const app = express();
const PORT = process.env.PORT;


app.use(cors({ origin: ["http://localhost:2000"],credentials: true, optionsSuccessStatus:200 }));
app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ ok: true, msg: `home route` });
});
app.use("/auth", require("./routes/authRoute"));
app.use("/movies", require("./routes/movieRoute"));
app.use("/bookings", require("./routes/bookingRoute"));
app.use((req,res)=>{
    if(req.accepts("html")){
        res.status(404).sendFile(path.join(__dirname, "views", "notfound.html"))
    }else{
        res.status(404).json({ok: false , msg: "not found page"})
    }
})
pool.query("SELECT 1").then(() => {
    console.log("connected to db successfully");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  }).catch((err) => {
    console.log("error while connecting to db: ", err);
});
