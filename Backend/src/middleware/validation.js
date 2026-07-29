import { AppError } from "../utils/AppErorr.js";

export const validation = (schema) => {

    return (req, res, next) => {

        const inputs = {
            body: req.body,
            params: req.params,
            query: req.query,
            headers: req.headers,
        };

        const { error } = schema.validate(inputs, {
            abortEarly: false,
        });

        if (error) {
            return next(
                new AppError(
                    error.details.map(err => err.message).join(", "),
                    400
                )
            );
        }

        next();
    };

};