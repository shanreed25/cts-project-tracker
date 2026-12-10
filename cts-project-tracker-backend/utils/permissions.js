/*
  decides if a logged in user may view and change a project
  (and the tasks inside it)

  project: a Project document, already loaded with findById
  user: req.user, from the token (_id is a string, role is the role)

  returns true or false, the route sends the 403
*/
export function canManageProject(project, user) {
  // project.user is an ObjectId, req.user._id is a string, so compare as strings
  const isCreator = project.user.toString() === user._id;

  // a template: the instructor or admin who made it, or any admin
  if (project.type === "template") {
    return isCreator || user.role === "admin";
  }

  /*
    personal projects are private to their owner, admins included
    (old projects without a type land here too, which is the safe default)
  */
  return isCreator;
}
