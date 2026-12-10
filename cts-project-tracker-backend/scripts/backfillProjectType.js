import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../config/connection.js";
import Project from "../models/Project.js";

await connectToDB();

/*
find every project with no type field and set it to "personal".
$exists is an operator, and sanitizeFilter (on in connection.js)
would strip it, so it is wrapped in mongoose.trusted like in the roster route
*/
const result = await Project.updateMany(
  { type: mongoose.trusted({ $exists: false }) },
  { type: "personal" },
);

// modifiedCount is how many projects were changed
console.log(`Updated ${result.modifiedCount} project(s) to type "personal"`);

await mongoose.disconnect();