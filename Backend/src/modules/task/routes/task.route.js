import { Router } from "express";
import { protectRoutes } from "../../auth/controllers/auth.controller.js";
import { createTask, deleteTask, filterTasks, getAllTasks, getSingleTask, updateTask } from "../controllers/task.controller.js";
import { validation } from "../../../middleware/validation.js";
import { createTaskSchema, filterTaskSchema, taskIdSchema, updateTaskSchema } from "../../../validation/task.validation.js";



const taskRouter = Router()

taskRouter.post("/",protectRoutes,validation(createTaskSchema),createTask)

taskRouter.get("/", protectRoutes,validation(filterTaskSchema), filterTasks);

taskRouter.get("/:id", protectRoutes,validation(taskIdSchema), getSingleTask);

taskRouter.put("/:id", protectRoutes,validation(updateTaskSchema), updateTask);

taskRouter.delete("/:id", protectRoutes,validation(taskIdSchema), deleteTask);


export default taskRouter;




