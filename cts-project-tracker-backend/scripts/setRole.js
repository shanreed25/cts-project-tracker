import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../config/connection.js";
import User, { ROLES } from "../models/User.js";

// process.argv holds the command-line words
// "npm run set-role -- test@example.com admin" gives
// email = 'test@example.com' and role = 'admin'.
const [email, role] = process.argv.slice(2);

/*
if email is missing or the role is not one of the 
allowed values stop before touching the database
*/
if (!email || !ROLES.includes(role)) {
  console.error(
    `Usage: npm run set-role -- someone@example.com <${ROLES.join("|")}>`,
  );
  process.exit(1); // script failed
}

await connectToDB();

// find the user by email and set their role
const user = await User.findOneAndUpdate(
  { email: email.toLowerCase().trim() },
  { role },
  { returnDocument: "after", runValidators: true },
);

// findOneAndUpdate returns null when no user matches the email
if (user) {
  console.log(`${user.username} is now ${user.role}`);
} else {
  console.log(`No user found with email ${email}`);
}

/*
close the database connection. Without this, the open connection
keeps Node running and the script never exits
*/
await mongoose.disconnect();
