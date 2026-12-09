import { Schema, model } from "mongoose";

const rosterSchema = new Schema({
  name: {
    // the class name, shows on assigned projects
    type: String,
    required: [true, "Class name is required"],
    unique: true,
    trim: true,
  },

  /* instructor who owns this roster but it is
     not required because an admin can create 
     a roster before choosing an instructor
  */
  instructor: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },

  /*
    a roster has many students and a student 
    can appear in more than one roster, 
    the array will be empty by default
  */
  students: [
    {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  ],
});

const Roster = model("Roster", rosterSchema);

export default Roster;
