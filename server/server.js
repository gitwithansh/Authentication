import 'dotenv/config'
import express from 'express'
import cors from'cors'
import cookieParser from 'cookie-parser'
import conectDb from './config/mongodb.js'
import authRouter from './routes/authRoutes.js'
import bodyParser from 'body-parser'
import userRouter from './routes/userRoutes.js'


conectDb();
const allowedOrigins=['http://localhost:5173']

const app=express()
const port=process.env.port||4000

app.use(cors({ origin:allowedOrigins,credentials:true}))
app.use(express.json())
app.use(express.urlencoded({extended:true}))
// app.use(bodyParser.json())
// app.use(bodyParser.urlencoded({extended:true}))
app.use(cookieParser())

app.use('/api/auth',authRouter)
app.use('/api/user',userRouter)

app.listen(port,()=>{
    console.log(`server has started on http://localhost:${port}`)
})