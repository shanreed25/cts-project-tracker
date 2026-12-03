import { Schema, model } from 'mongoose';

const STATUSES = ['To Do', 'In Progress', 'Done'];

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      required: [true, 'Project description is required'],
    },
    status: {
      type: String,
      /* setter that runs before the enum check
       it converts "done", "TO DO", or " In progress "
       to values that match one of the STATUSES
      */
      set: (value) => {
        if (typeof value !== 'string') return value;
        const match = STATUSES.find((s) => s.toLowerCase() === value.trim().toLowerCase());
        return match || value;
      },
      enum: {
        values: ['To Do', 'In Progress', 'Done'],//only these three values are accepted
        message: 'Status can only be To Do, In Progress, or Done',
      },
      default: 'To Do',
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',//reference to a Project which has the user ref
      required: true,
    },
  }
);

const Task = model('Task', taskSchema);

export default Task;
