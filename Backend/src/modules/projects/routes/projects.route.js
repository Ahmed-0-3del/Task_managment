import { Router } from "express";
import { protectRoutes } from "../../auth/controllers/auth.controller.js";
import { addMember, createProject, deleteProject, getAllProjects, getSingleProject, removeMember, updateProject } from "../controllers/projects.controller.js";
import { validation } from "../../../middleware/validation.js";
import { addMemberSchema, createProjectSchema, projectIdSchema, removeMemberSchema, updateProjectSchema } from "../../../validation/project.validation.js";


const projectRouter = Router();

projectRouter.post("/",protectRoutes,validation(createProjectSchema),createProject)

projectRouter.get("/", protectRoutes, getAllProjects);

projectRouter.get("/:id", protectRoutes,validation(projectIdSchema), getSingleProject);

projectRouter.put("/:id", protectRoutes,validation(updateProjectSchema), updateProject);

projectRouter.delete("/:id", protectRoutes,validation(projectIdSchema), deleteProject);

projectRouter.post("/:id/members",protectRoutes,validation(addMemberSchema),addMember)

projectRouter.delete("/:id/members/:userId",protectRoutes,validation(removeMemberSchema),removeMember)

export default projectRouter;
