import "dotenv/config";
import express from "express";
import cors from "cors";
import connectToDB from "./config/connection.js";
import routes from "./routes/index.js";
import errorHandler from "./utils/errorHandler.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Project Tracker");
});

app.use(routes);

app.use(errorHandler);

await connectToDB();

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
