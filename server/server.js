import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"
import { question } from "./question"

const app = express()
app.use(cors())

const server = http.createServer(app)

// room = {
//   players: [],
//   settings,
//   status,
//   currentQuestionIndex: 0,
//   selectedQuestions: [],
//   timer: null,
//   answeredPlayers: []
// }



// rooms = {
//   ROOM123: {
//     hostId: "socketId",
//     players: [
//       { id: "socketId", name: "A", score: 0 }
//     ],
//     settings: null,
//     status: "waiting"
//   }
// };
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

function getQuestionsByCategory(categories) {
  if (!categories || categories.length === 0) return question;

  return question.filter(q => categories.includes(q.category));
}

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
        callback({ roomCode, isHost: true, players: rooms[roomCode].players })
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

    socket.on("set-settings",({roomCode, settings},callback)=>{
        const room = rooms[roomCode];
        if(!room) return callback({error:"Room not found."})
        if(room.hostId !== socket.id) return callback({error:"only host can change settings"})
        
        room.settings = settings;
        io.to(roomCode).emit("setting-updated",settings);
        callback({success:true})
    })

    socket.on("start-game",({roomCode},callback)=>{
        const room = rooms[roomCode];
        if(!room) return callback({error:"Room not found."})
        if(room.hostId !== socket.id) return callback({error:"only host can start game"})
        if (!room.settings) return callback({ error: "Set game settings first" });

        const filtered = getQuestionsByCategory(room.settings.categories)
        room.selectedQuestions = filtered

        room.currentQuestionIndex = 0

        room.status = "playing";

        io.to(roomCode).emit("game-started",{
            settings:room.settings
        })

        callback({success:true})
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