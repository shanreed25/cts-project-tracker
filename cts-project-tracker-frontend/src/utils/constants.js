export const ROLES = ["admin", "instructor", "student"];
export const STATUSES = ["To Do", "In Progress", "Done"];

/* the statuses themselves cannot be a class name because
    they have spaces in them so this maps each status to a CSS class
 */
export const STATUS_KEYS = {
  "To Do": "todo",
  "In Progress": "progress",
  Done: "done",
};