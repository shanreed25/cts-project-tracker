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

  /*
    templates and assigned copies: the creator or any admin.
    a copy's user is the template's creator, so the same rule fits both
  */
  if (project.type === "template" || project.type === "assigned") {
    return isCreator || user.role === "admin";
  }

  /*
    personal projects are private to their owner, admins included
    (old projects without a type land here too, which is the safe default)
  */
  return isCreator;
}

/*
  true when the project is a copy assigned to this user (the student).
  the student can view it and change task status, but not manage it
*/
export function isAssignedStudent(project, user) {
  return (
    project.type === "assigned" &&
    // ?. in case assignedTo is missing; it is an ObjectId, so compare as strings
    project.assignedTo?.toString() === user._id
  );
}

/*
  who may see a project and its tasks:
  everyone who can manage it, plus the student it is assigned to
*/
export function canViewProject(project, user) {
  return canManageProject(project, user) || isAssignedStudent(project, user);
}
