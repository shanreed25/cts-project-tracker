import { Router } from "express";
import userRoutes from "./userRoutes.js";
import projectRoutes from "./projectRoutes.js";
import taskRoutes from "./taskRoutes.js";
import rosterRoutes from "./rosterRoutes.js";

const router = Router();

// /api/users
router.use("/users", userRoutes);

// /api/projects
router.use("/projects", projectRoutes);

// /api/rosters
router.use('/rosters', rosterRoutes);


// /api
/* 
tasks routes need two different kind of routes 
/projects/:projectId/tasks and /tasks/:taskId
each path implmentation is inside taskRoute.js
*/
router.use("/", taskRoutes);//must com last because it is mounted at /

export default router;
