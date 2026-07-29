import Joi from "joi";

export const registerSchema = Joi.object({

    body: Joi.object({

        fullName: Joi.string()
            .min(3)
            .max(30)
            .required(),

        email: Joi.string()
            .email()
            .required(),

        password: Joi.string()
            .min(6)
            .required(),

        role: Joi.string()
            .valid("admin", "user")
            .optional(),

    }),

    params: Joi.object({}),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});




export const loginSchema = Joi.object({

    body: Joi.object({

        email: Joi.string()
            .email()
            .required(),

        password: Joi.string()
            .required(),

    }),

    params: Joi.object({}),

    query: Joi.object({}),

    headers: Joi.object().unknown(true),

});