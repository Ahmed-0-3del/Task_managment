
import { db } from "../../../../DB/dbConnection.js";
import { handleError } from "../../../middleware/handelErorr.js";
import { AppError } from "../../../utils/AppErorr.js";


//  Create Project 
export const createProject = handleError(

    async (req, res, next) => {

        const { name, description } = req.body;

        // Create Project
        const [result] = await db.execute(
            `
            INSERT INTO projects (name, description, owner_id)
            VALUES (?, ?, ?)
            `,
            [name, description, req.user.id]
        );

        const projectId = result.insertId;

        // Add Owner as Member
        await db.execute(
            `
            INSERT INTO project_members (project_id, user_id)
            VALUES (?, ?)
            `,
            [projectId, req.user.id]
        );

        // Get Project
        const [project] = await db.execute(
            `
            SELECT
                p.id,
                p.name,
                p.description,
                p.owner_id,
                p.created_at,
                p.updated_at
            FROM projects p
            WHERE p.id = ?
            `,
            [projectId]
        );

        res.status(201).json({
            status: "success",
            message: "Project created successfully",
            project: project[0],
        });

    }

);


//  Get All Projects 
export const getAllProjects = handleError(

    async (req, res, next) => {

        const [projects] = await db.execute(
            `
            SELECT
                p.id,
                p.name,
                p.description,
                p.owner_id,
                u.full_name AS owner_name,
                u.email AS owner_email,
                p.created_at,
                p.updated_at
            FROM projects p

            INNER JOIN project_members pm
                ON p.id = pm.project_id

            INNER JOIN users u
                ON p.owner_id = u.id

            WHERE pm.user_id = ?
            ORDER BY p.created_at DESC
            `,
            [req.user.id]
        );

        res.status(200).json({

            status: "success",

            results: projects.length,

            projects,

        });

    }

);


//  Get Single Project 
export const getSingleProject = handleError(

    async (req, res, next) => {

        const { id } = req.params;

        const [project] = await db.execute(
            `
            SELECT
                p.id,
                p.name,
                p.description,
                p.owner_id,
                u.full_name AS owner_name,
                u.email AS owner_email,
                p.created_at,
                p.updated_at
            FROM projects p

            INNER JOIN project_members pm
                ON p.id = pm.project_id

            INNER JOIN users u
                ON p.owner_id = u.id

            WHERE
                p.id = ?
                AND pm.user_id = ?
            `,
            [id, req.user.id]
        );

        if (project.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        // Get Members
        const [members] = await db.execute(
            `
            SELECT
                u.id,
                u.full_name,
                u.email,
                u.role
            FROM project_members pm

            INNER JOIN users u
                ON pm.user_id = u.id

            WHERE pm.project_id = ?
            `,
            [id]
        );

        project[0].members = members;

        res.status(200).json({

            status: "success",

            project: project[0],

        });

    }

);


//  Update Project 
export const updateProject = handleError(

    async (req, res, next) => {

        const { id } = req.params;
        const { name, description } = req.body;

        // Check Project
        const [project] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, req.user.id]
        );

        if (project.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        await db.execute(
            `
            UPDATE projects
            SET
                name = ?,
                description = ?
            WHERE id = ?
            `,
            [
                name || project[0].name,
                description || project[0].description,
                id,
            ]
        );

        const [updatedProject] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Project updated successfully",

            project: updatedProject[0],

        });

    }

);


//  Delete Project 
export const deleteProject = handleError(

    async (req, res, next) => {

        const { id } = req.params;

        const [project] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, req.user.id]
        );

        if (project.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        await db.execute(
            `
            DELETE FROM projects
            WHERE id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Project deleted successfully",

        });

    }

);


//  Add Member 
export const addMember = handleError(

    async (req, res, next) => {

        const { id } = req.params;
        const { userId } = req.body;

        // Check Project
        const [project] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, req.user.id]
        );

        if (project.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        // Check User
        const [user] = await db.execute(
            `
            SELECT id
            FROM users
            WHERE id = ?
            `,
            [userId]
        );

        if (user.length === 0) {
            return next(new AppError("User not found", 404));
        }

        // Check Member Exists
        const [member] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [id, userId]
        );

        if (member.length > 0) {
            return next(new AppError("User already exists in project", 409));
        }

        // Add Member
        await db.execute(
            `
            INSERT INTO project_members(project_id,user_id)
            VALUES(?,?)
            `,
            [id, userId]
        );

        const [members] = await db.execute(
            `
            SELECT
                u.id,
                u.full_name,
                u.email,
                u.role
            FROM project_members pm
            INNER JOIN users u
                ON pm.user_id = u.id
            WHERE pm.project_id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Member added successfully",

            members,

        });

    }

);


//  Remove Member 
export const removeMember = handleError(

    async (req, res, next) => {

        const { id, userId } = req.params;

        // Check Project
        const [project] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            AND owner_id = ?
            `,
            [id, req.user.id]
        );

        if (project.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        // Can't remove owner
        if (Number(userId) === Number(req.user.id)) {
            return next(new AppError("Owner cannot be removed", 400));
        }

        // Check Member
        const [member] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [id, userId]
        );

        if (member.length === 0) {
            return next(new AppError("Member not found", 404));
        }

        // Remove Member
        await db.execute(
            `
            DELETE FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [id, userId]
        );

        const [members] = await db.execute(
            `
            SELECT
                u.id,
                u.full_name,
                u.email,
                u.role
            FROM project_members pm
            INNER JOIN users u
                ON pm.user_id = u.id
            WHERE pm.project_id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Member removed successfully",

            members,

        });

    }

);


