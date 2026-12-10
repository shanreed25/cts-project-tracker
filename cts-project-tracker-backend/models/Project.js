import { Schema, model } from "mongoose";

const projectSchema = new Schema({
  name: {
    type: String,
    required: [true, "Project name is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Project description is required"],
    trim: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User", // reference to the User who owns this project
    required: true,
  },
  /* 
    which kind of project this is
    personal = the owner's own project (everything that exists today)
    template = an instructor's or admin's master copy
    assigned = one student's copy of a template (built in a later slice)
  */
  type: {
    type: String,
    enum: {
      values: ["personal", "template", "assigned"],
      message: "{VALUE} is not a valid project type",
    },
    default: "personal", // new projects from POST /api/projects get this automatically
  },
    /*
    the next three are only set on assigned copies (type: "assigned"),
    personal projects and templates leave them empty
  */

  // the template this copy was made from
  template: {
    type: Schema.Types.ObjectId,
    ref: "Project",
  },

  // the student who works on this copy
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },

  // the roster (class) it was assigned through, so the class name can show on the copy
  roster: {
    type: Schema.Types.ObjectId,
    ref: "Roster",
  },
});

const Project = model("Project", projectSchema);

export default Project;
