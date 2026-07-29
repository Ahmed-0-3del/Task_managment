import { Router } from "express";
import { login, register , getMe, protectRoutes } from "../controllers/auth.controller.js";
import { validation } from "../../../middleware/validation.js";
import { loginSchema, registerSchema } from "../../../validation/auth.validation.js";




const authRouter = Router();

authRouter.post("/register",validation(registerSchema),register)

authRouter.post("/login",validation(loginSchema), login);

authRouter.get("/me", protectRoutes, getMe);


export default authRouter