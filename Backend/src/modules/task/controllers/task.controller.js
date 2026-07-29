
import { db } from "../../../../DB/dbConnection.js";
import { handleError } from "../../../middleware/handelErorr.js";
import { AppError } from "../../../utils/AppErorr.js";


//  Create Task 
export const createTask = handleError(

    async (req, res, next) => {

        const {
            title,
            description,
            status,
            priority,
            dueDate,
            assignee,
            project,
        } = req.body;

        // Check Project
        const [projects] = await db.execute(
            `
            SELECT *
            FROM projects
            WHERE id = ?
            `,
            [project]
        );

        if (projects.length === 0) {
            return next(new AppError("Project not found", 404));
        }

        // Check Assignee
        const [users] = await db.execute(
            `
            SELECT id
            FROM users
            WHERE id = ?
            `,
            [assignee]
        );

        if (users.length === 0) {
            return next(new AppError("User not found", 404));
        }

        // Current User is Member
        const [member] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [project, req.user.id]
        );

        if (member.length === 0) {
            return next(
                new AppError(
                    "You are not a member of this project",
                    403
                )
            );
        }

        // Assignee is Member
        const [assigneeMember] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [project, assignee]
        );

        if (assigneeMember.length === 0) {
            return next(
                new AppError(
                    "Assignee is not a member of this project",
                    400
                )
            );
        }

        // Create Task
        const [result] = await db.execute(
            `
            INSERT INTO tasks
            (
                title,
                description,
                status,
                priority,
                due_date,
                creator_id,
                assignee_id,
                project_id
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                title,
                description,
                status,
                priority,
                dueDate,
                req.user.id,
                assignee,
                project,
            ]
        );

        const [task] = await db.execute(
            `
            SELECT *
            FROM tasks
            WHERE id = ?
            `,
            [result.insertId]
        );

        res.status(201).json({

            status: "success",

            message: "Task created successfully",

            task: task[0],

        });

    }

);


//  Get All Tasks 
export const getAllTasks = handleError(

    async (req, res, next) => {

        const [tasks] = await db.execute(
            `
            SELECT

                t.*,

                creator.full_name AS creator_name,
                creator.email AS creator_email,

                assignee.full_name AS assignee_name,
                assignee.email AS assignee_email,

                p.name AS project_name

            FROM tasks t

            INNER JOIN project_members pm
                ON t.project_id = pm.project_id

            INNER JOIN users creator
                ON t.creator_id = creator.id

            INNER JOIN users assignee
                ON t.assignee_id = assignee.id

            INNER JOIN projects p
                ON t.project_id = p.id

            WHERE pm.user_id = ?

            ORDER BY t.created_at DESC
            `,
            [req.user.id]
        );

        res.status(200).json({

            status: "success",

            results: tasks.length,

            tasks,

        });

    }

);





//  Get Single Task 
export const getSingleTask = handleError(

    async (req, res, next) => {

        const { id } = req.params;

        const [tasks] = await db.execute(
            `
            SELECT

                t.*,

                creator.full_name AS creator_name,
                creator.email AS creator_email,

                assignee.full_name AS assignee_name,
                assignee.email AS assignee_email,

                p.name AS project_name

            FROM tasks t

            INNER JOIN users creator
                ON t.creator_id = creator.id

            INNER JOIN users assignee
                ON t.assignee_id = assignee.id

            INNER JOIN projects p
                ON t.project_id = p.id

            INNER JOIN project_members pm
                ON t.project_id = pm.project_id

            WHERE
                t.id = ?
                AND pm.user_id = ?
            `,
            [id, req.user.id]
        );

        if (tasks.length === 0) {
            return next(new AppError("Task not found", 404));
        }

        res.status(200).json({

            status: "success",

            task: tasks[0],

        });

    }

);


//  Update Task 
export const updateTask = handleError(

    async (req, res, next) => {

        const { id } = req.params;

        const [tasks] = await db.execute(
            `
            SELECT *
            FROM tasks
            WHERE id = ?
            `,
            [id]
        );

        if (tasks.length === 0) {
            return next(new AppError("Task not found", 404));
        }

        const task = tasks[0];

        // Check Member
        const [member] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE
                project_id = ?
                AND user_id = ?
            `,
            [task.project_id, req.user.id]
        );

        if (member.length === 0) {
            return next(new AppError("Unauthorized", 403));
        }

        let assigneeId = req.body.assignee || task.assignee_id;

        // Check New Assignee
        if (req.body.assignee) {

            const [assignee] = await db.execute(
                `
                SELECT *
                FROM project_members
                WHERE
                    project_id = ?
                    AND user_id = ?
                `,
                [task.project_id, req.body.assignee]
            );

            if (assignee.length === 0) {
                return next(
                    new AppError(
                        "Assignee is not a member of this project",
                        400
                    )
                );
            }

        }

        await db.execute(
            `
            UPDATE tasks
            SET
                title = ?,
                description = ?,
                status = ?,
                priority = ?,
                due_date = ?,
                assignee_id = ?
            WHERE id = ?
            `,
            [
                req.body.title || task.title,
                req.body.description || task.description,
                req.body.status || task.status,
                req.body.priority || task.priority,
                req.body.dueDate || task.due_date,
                assigneeId,
                id,
            ]
        );

        const [updatedTask] = await db.execute(
            `
            SELECT *
            FROM tasks
            WHERE id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Task updated successfully",

            task: updatedTask[0],

        });

    }

);





//  Delete Task 
export const deleteTask = handleError(

    async (req, res, next) => {

        const { id } = req.params;

        const [tasks] = await db.execute(
            `
            SELECT *
            FROM tasks
            WHERE id = ?
            `,
            [id]
        );

        if (tasks.length === 0) {
            return next(new AppError("Task not found", 404));
        }

        const task = tasks[0];

        // Check if current user is a member of the project
        const [member] = await db.execute(
            `
            SELECT *
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [task.project_id, req.user.id]
        );

        if (member.length === 0) {
            return next(new AppError("Unauthorized", 403));
        }

        await db.execute(
            `
            DELETE FROM tasks
            WHERE id = ?
            `,
            [id]
        );

        res.status(200).json({

            status: "success",

            message: "Task deleted successfully",

        });

    }

);


//  Filter Tasks 
export const filterTasks = handleError(

    async (req, res, next) => {

        const { status, priority, project } = req.query;

        let sql = `
            SELECT

                t.*,

                creator.full_name AS creator_name,
                creator.email AS creator_email,

                assignee.full_name AS assignee_name,
                assignee.email AS assignee_email,

                p.name AS project_name

            FROM tasks t

            INNER JOIN project_members pm
                ON t.project_id = pm.project_id

            INNER JOIN users creator
                ON t.creator_id = creator.id

            INNER JOIN users assignee
                ON t.assignee_id = assignee.id

            INNER JOIN projects p
                ON t.project_id = p.id

            WHERE pm.user_id = ?
        `;

        const values = [req.user.id];

        if (status) {
            sql += " AND t.status = ?";
            values.push(status);
        }

        if (priority) {
            sql += " AND t.priority = ?";
            values.push(priority);
        }

        if (project) {
            sql += " AND t.project_id = ?";
            values.push(project);
        }

        sql += " ORDER BY t.created_at DESC";

        const [tasks] = await db.execute(sql, values);

        res.status(200).json({

            status: "success",

            results: tasks.length,

            tasks,

        });

    }

);

