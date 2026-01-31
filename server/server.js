import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"

const app = express()
app.use(cors())

const server = http.createServer(app)

const rooms = {}
function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
})

io.on("connection", (socket) => {
    console.log("User connected:", socket.id)

    socket.on("create-room", ({ name }, callback) => {
        const roomCode = generateRoomCode()
        rooms[roomCode] = {
            hostId: socket.id,
            players: [{ id: socket.id, name: name, score: 0 }],
            settings: null,
            status: "waiting"
        }
        socket.join(roomCode);
        callback({ roomCode, isHost: "true", players: rooms[roomCode].players })
    })

    

    socket.on("join-room", ({ roomCode, name }, callback) => {
        const room = rooms[roomCode]
        if (!room) {
            return callback({ error: "Room not found." })
        }
        if (room.status !== "waiting") {
            return callback({ error: "Game already started." })
        }
        room.players.push({
            id: socket.id,
            name: name,
            score: 0
        })
        socket.join(roomCode);
        io.to(roomCode).emit("room-update", room.players);
        callback({ roomCode, isHost: "false", players: room.players })
        console.log(`${name} joined room ${roomCode}`);
    })

    socket.on("disconnect", () => {
        for (const roomCode in rooms) {
            const room = rooms[roomCode]

            room.players = room.players.filter(p => p.id !== socket.id);

            if (room.hostId === socket.id) {
                delete rooms[roomCode];
                io.to(roomCode).emit("room-closed");
                console.log("Room closed:", roomCode);
                return;
            }
            io.to(roomCode).emit("room-update", room.players);
        }
        console.log("User disconnected:", socket.id)
    })
})

server.listen(4000, () => {
    console.log(`Server is running on http://localhost:4000`)
})