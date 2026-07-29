import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import "./DB/dbConnection.js";
import authRouter from './src/modules/auth/routes/auth.route.js'
import projectRouter from './src/modules/projects/routes/projects.route.js'
import taskRouter from './src/modules/task/routes/task.route.js'
import { globalError } from './src/middleware/globalError.js'


dotenv.config()
const app = express()
app.use(cors())
app.use(express.json())
const port = process.env.PORT || 5000
app.get('/', (req, res) => {
  res.send('Hello World!')
})



app.use("/api/v1/auth",authRouter)
app.use("/api/v1/projects", projectRouter);
app.use("/api/v1/tasks", taskRouter);

app.use(globalError);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

