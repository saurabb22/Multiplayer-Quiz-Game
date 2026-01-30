import express from "express"
import http from "http"
import { Server} from "socket.io"
import cors from "cors"

const app = express()
app.use(cors())

const server = http.createServer(app)

// for server check
// app.get("/", (req,res)=>{
//     res.send("Hello world")
// })


const io = new Server(server, {
    cors:{
        origin:"http://localhost:3000",
        methods:["GET", "POST"]
    }
})

io.on("connection", (socket)=>{
    console.log("User connected:", socket.id)


    socket.on("disconnect", ()=>{
        console.log("User disconnected:", socket.id)
    })
})

server.listen(4000, ()=>{
    console.log(`Server is running on http://localhost:4000`)
})