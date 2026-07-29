import Joi from "joi";

const idSchema = Joi.number().integer().positive();

export const createTaskSchema = Joi.object({

    body: Joi.object({

        title: Joi.string().min(3).max(100).required(),

        description: Joi.string().required(),

        status: Joi.string()
            .valid("todo", "in_progress", "done")
            .required(),

        priority: Joi.string()
            .valid("low", "medium", "high")
            .required(),

        dueDate: Joi.date().required(),

        assignee: idSchema.required(),

        project: idSchema.required(),

    }),

    params: Joi.object({}),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});





export const updateTaskSchema = Joi.object({

    body: Joi.object({

        title: Joi.string().min(3).max(100),

        description: Joi.string(),

        status: Joi.string()
            .valid("todo", "in_progress", "done"),

        priority: Joi.string()
            .valid("low", "medium", "high"),

        dueDate: Joi.date(),

        assignee: idSchema,

    }),

    params: Joi.object({

        id: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});





export const taskIdSchema = Joi.object({

    body: Joi.object({}),

    params: Joi.object({

        id: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});





export const filterTaskSchema = Joi.object({

    body: Joi.object({}),

    params: Joi.object({}),

    query: Joi.object({

        status: Joi.string()
            .valid("todo", "in_progress", "done"),

        priority: Joi.string()
            .valid("low", "medium", "high"),

        project: idSchema,

    }),

    headers: Joi.object().unknown(true),

});