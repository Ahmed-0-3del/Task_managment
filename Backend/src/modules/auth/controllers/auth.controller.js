

import { db } from "../../../../DB/dbConnection.js";
import { handleError } from "../../../middleware/handelErorr.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { AppError } from "../../../utils/AppErorr.js";


// Register 
export const register = handleError(async (req, res, next) => {

    const { fullName, email, password, role } = req.body;

    // Check Email
    const [isExist] = await db.execute(
        "SELECT id FROM users WHERE email = ?",
        [email]
    );

    if (isExist.length > 0) {
        return next(new AppError("Email already exists", 409));
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert User
    const [result] = await db.execute(
        `INSERT INTO users (full_name, email, password, role)
         VALUES (?, ?, ?, ?)`,
        [
            fullName,
            email,
            hashedPassword,
            role || "member"
        ]
    );

    res.status(201).json({
        status: "success",
        message: "User created successfully",
        user: {
            id: result.insertId,
            fullName,
            email,
            role: role || "member"
        }
    });

});


//  Login
export const login = handleError(async (req, res, next) => {

    const { email, password } = req.body;

    // Find User
    const [users] = await db.execute(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    if (users.length === 0) {
        return next(new AppError("Invalid email or password", 401));
    }

    const user = users[0];

    // Compare Password
    const isMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!isMatch) {
        return next(new AppError("Invalid email or password", 401));
    }

    // Generate Token
    const token = jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );

    delete user.password;

    res.status(200).json({
        status: "success",
        message: "Login successful",
        token,
        user: {
            id: user.id,
            fullName: user.full_name,
            email: user.email,
            role: user.role
        }
    });

});


//  Get Me
export const getMe = handleError(async (req, res, next) => {

    const [users] = await db.execute(
        `SELECT
            id,
            full_name,
            email,
            role,
            created_at
         FROM users
         WHERE id = ?`,
        [req.user.id]
    );

    if (users.length === 0) {
        return next(new AppError("User not found", 404));
    }

    res.status(200).json({
        status: "success",
        user: users[0]
    });

});


//  Protect Routes 
export const protectRoutes = handleError(async (req, res, next) => {

    // 1. Get Token
    let { token } = req.headers;

    if (!token) {
        return next(
            new AppError("Please provide token", 401)
        );
    }

    // 2. Verify Token
    let decoded;

    try {

        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

    } catch (error) {

        return next(
            new AppError(
                "Session expired, please login again",
                401
            )
        );
    }

    // 3. Check User
    const [users] = await db.execute(
        `SELECT
            id,
            full_name,
            email,
            role
         FROM users
         WHERE id = ?`,
        [decoded.userId]
    );

    if (users.length === 0) {
        return next(
            new AppError("User not found", 404)
        );
    }

    // 4. Save User In Request
    req.user = users[0];

    next();

});