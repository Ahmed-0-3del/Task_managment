import Joi from "joi";

const idSchema = Joi.number().integer().positive();

export const createProjectSchema = Joi.object({

    body: Joi.object({

        name: Joi.string()
            .min(3)
            .max(50)
            .required(),

        description: Joi.string()
            .min(5)
            .required(),

    }),

    params: Joi.object({}),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});


export const updateProjectSchema = Joi.object({

    body: Joi.object({

        name: Joi.string()
            .min(3)
            .max(50),

        description: Joi.string()
            .min(5),

    }),

    params: Joi.object({

        id: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});


export const projectIdSchema = Joi.object({

    body: Joi.object({}),

    params: Joi.object({

        id: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});


export const addMemberSchema = Joi.object({

    body: Joi.object({

        userId: idSchema.required(),

    }),

    params: Joi.object({

        id: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});


export const removeMemberSchema = Joi.object({

    body: Joi.object({}),

    params: Joi.object({

        id: idSchema.required(),

        userId: idSchema.required(),

    }),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});