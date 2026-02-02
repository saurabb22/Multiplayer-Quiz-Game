// import express from "express"
// import http from "http"
// import { Server } from "socket.io"
// import cors from "cors"
// import { question } from "./question.js"

// const app = express()
// app.use(cors())

// const server = http.createServer(app)


// // our object will look like this
// // room = {
// //   players: [],
// //   settings,
// //   status,
// //   currentQuestionIndex: 0,
// //   selectedQuestions: [],
// //   timer: null,
// //   answeredPlayers: []
// // }



// // rooms = {
// //   ROOM123: {
// //     hostId: "socketId",
// //     players: [
// //       { id: "socketId", name: "A", score: 0 }
// //     ],
// //     settings: null,
// //     status: "waiting"
// //   }
// // };
// const rooms = {}
// function generateRoomCode() {
//     return Math.random().toString(36).substring(2, 8).toUpperCase();
// }

// const io = new Server(server, {
//     cors: {
//         origin: "http://localhost:3000",
//         methods: ["GET", "POST"]
//     }
// })


// // get Questoins by category
// function getQuestionsByCategory(categories) {
//     if (!categories || categories.length === 0) return question;

//     return question.filter(q => categories.includes(q.category));
// }



// io.on("connection", (socket) => {
//     console.log("User connected:", socket.id)

//     socket.on("create-room", ({ name }, callback) => {
//         const roomCode = generateRoomCode()
//         rooms[roomCode] = {
//             hostId: socket.id,
//             players: [{ id: socket.id, name: name, score: 0 }],
//             settings: null,
//             status: "waiting",

//             currentQuestionIndex: 0,
//             selectedQuestions: [],
//             answeredPlayers: [],
//             timer: null

//         }
//         socket.join(roomCode);
//         callback({ roomCode, isHost: true, players: rooms[roomCode].players })
//     })



//     socket.on("join-room", ({ roomCode, name }, callback) => {
//         const room = rooms[roomCode]
//         if (!room) {
//             return callback({ error: "Room not found." })
//         }
//         if (room.status !== "waiting") {
//             return callback({ error: "Game already started." })
//         }
//         room.players.push({
//             id: socket.id,
//             name: name,
//             score: 0
//         })
//         socket.join(roomCode);
//         io.to(roomCode).emit("room-update", room.players);
//         callback({ roomCode, isHost: false, players: room.players })
//         console.log(`${name} joined room ${roomCode}`);
//     })

//     socket.on("set-settings", ({ roomCode, settings }, callback) => {
//         const room = rooms[roomCode];
//         if (!room) return callback({ error: "Room not found." })
//         if (room.hostId !== socket.id) return callback({ error: "only host can change settings" })

//         room.settings = settings;
//         io.to(roomCode).emit("setting-updated", settings);
//         callback({ success: true })
//     })

//     socket.on("start-game", ({ roomCode }, callback) => {
//         const room = rooms[roomCode];
//         if (!room) return callback({ error: "Room not found." })
//         if (room.hostId !== socket.id) return callback({ error: "only host can start game" })
//         if (!room.settings) return callback({ error: "Set game settings first" });

//         const filtered = getQuestionsByCategory(room.settings.categories)
//         room.selectedQuestions = filtered.sort(() => Math.random() - 0.5)

//         room.currentQuestionIndex = 0

//         room.status = "playing";

//         // io.to(roomCode).emit("game-started", {
//         //     settings: room.settings
//         // })
//         callback({ success: true })
//         sendQuestion(roomCode)
//     })

//     // annser submission
//     socket.on("submit-answer", ({ roomCode, answerIndex }) => {
//         const room = rooms[roomCode];
//         if (!room) return
//         if (room.answeredPlayers.includes(socket.id)) return;

//         const currentQuestion = room.selectedQuestions[room.currentQuestionIndex];

//         if (answerIndex === currentQuestion.correctIndex) {
//             const player = room.players.find((p) => (p.id === socket.id))
//             if (player) player.score += 1;
//         }
//         room.answeredPlayers.push(socket.id)
//     })



//     socket.on("disconnect", () => {
//         for (const roomCode in rooms) {
//             const room = rooms[roomCode]

//             room.players = room.players.filter(p => p.id !== socket.id);

//             if (room.timer) clearTimeout(room.timer);
//             delete rooms[roomCode];

//             if (room.hostId === socket.id) {
//                 delete rooms[roomCode];
//                 io.to(roomCode).emit("room-closed");
//                 console.log("Room closed:", roomCode);
//                 return;
//             }
//             io.to(roomCode).emit("room-update", room.players);
//         }
//         console.log("User disconnected:", socket.id)
//     })
// })


// // send question  while playing
// function sendQuestion(roomCode) {
//     const room = rooms[roomCode];
//     if (!room) return;

//     // agar room ka timer hai to pahle timer ko clear karo
//     if (room.timer) clearTimeout(room.timer)

//     // yaha par current question room.selectionQuestion[] jo ki array hai ooska index nikalo
//     const currentQuestion = room.selectedQuestions[room.currentQuestionIndex];


//     // it is checking edge case
//     if (!currentQuestion) {
//         endGame(roomCode);
//         return;
//     }

//     room.answeredPlayers.length = 0

//     io.to(roomCode).emit("new-question", {
//         question: currentQuestion.question,
//         options: currentQuestion.options,
//         index: room.currentQuestionIndex + 1
//     });

//     if (room.answeredPlayers.length === room.players.length) {
//         clearTimeout(room.timer);
//         endQuestion(roomCode);
//     }


//     room.timer = setTimeout(() => {
//         endQuestion(roomCode);
//     }, room.settings.timeLimit * 1000);
// }

// // end question
// function endQuestion(roomCode) {
//     const room = rooms[roomCode];
//     if (!room) return;

//     clearTimeout(room.timer)
//     const currentQuestion = room.selectedQuestions[room.currentQuestionIndex]

//     io.to(roomCode).emit("question-ended", { correctIndex: currentQuestion.correctIndex, players: room.players })
//     room.currentQuestionIndex += 1;

//     setTimeout(() => {
//         sendQuestion(roomCode);
//     }, 3000);

// };

// // end game
// function endGame(roomCode) {
//     const room = rooms[roomCode];
//     if (!room) return;
//     // Sort players by score (DESC)
//     const rankedPlayers = [...room.players].sort(
//         (a, b) => b.score - a.score
//     );

//     io.to(roomCode).emit("game-over", {
//         leaderboard: rankedPlayers
//     });

//     room.status = "finished";
// }


// server.listen(4000, () => {
//     console.log(`Server is running on http://localhost:4000`)
// })






import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"
import { question } from "./question.js"

const app = express()
app.use(cors())

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
})

const rooms = {}

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

function getQuestionsByCategory(categories) {
  if (!categories || categories.length === 0) return question
  return question.filter(q => categories.includes(q.category))
}

io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  socket.on("create-room", ({ name }, callback) => {
    const roomCode = generateRoomCode()

    rooms[roomCode] = {
      hostId: socket.id,
      players: [{ id: socket.id, name, score: 0 }],
      settings: null,
      status: "waiting",
      currentQuestionIndex: 0,
      selectedQuestions: [],
      answeredPlayers: [],
      timer: null
    }

    socket.join(roomCode)
    callback({ roomCode, isHost: true, players: rooms[roomCode].players })
  })

  socket.on("join-room", ({ roomCode, name }, callback) => {
    const room = rooms[roomCode]
    if (!room) return callback({ error: "Room not found" })
    if (room.status !== "waiting") return callback({ error: "Game already started" })

    room.players.push({ id: socket.id, name, score: 0 })
    socket.join(roomCode)

    io.to(roomCode).emit("room-update", room.players)
    callback({ roomCode, isHost: false, players: room.players })
  })

  socket.on("set-settings", ({ roomCode, settings }, callback) => {
    const room = rooms[roomCode]
    if (!room) return callback({ error: "Room not found" })
    if (room.hostId !== socket.id) return callback({ error: "Only host can change settings" })

    room.settings = settings
    io.to(roomCode).emit("setting-updated", settings)
    callback({ success: true })
  })

  socket.on("start-game", ({ roomCode }, callback) => {
    const room = rooms[roomCode]
    if (!room) return callback({ error: "Room not found" })
    if (room.hostId !== socket.id) return callback({ error: "Only host can start game" })
    if (!room.settings) return callback({ error: "Set settings first" })

    room.selectedQuestions = getQuestionsByCategory(room.settings.categories)
      .sort(() => Math.random() - 0.5)

    room.currentQuestionIndex = 0
    room.status = "playing"

    callback({ success: true })
    sendQuestion(roomCode)
  })

  socket.on("submit-answer", ({ roomCode, answerIndex }) => {
    const room = rooms[roomCode]
    if (!room) return
    if (room.answeredPlayers.includes(socket.id)) return

    const currentQuestion = room.selectedQuestions[room.currentQuestionIndex]

    if (answerIndex === currentQuestion.correctIndex) {
      const player = room.players.find(p => p.id === socket.id)
      if (player) player.score++
    }

    room.answeredPlayers.push(socket.id)

    if (room.answeredPlayers.length === room.players.length) {
      clearTimeout(room.timer)
      endQuestion(roomCode)
    }
  })

  socket.on("disconnect", () => {
    for (const roomCode in rooms) {
      const room = rooms[roomCode]
      const wasPlayer = room.players.some(p => p.id === socket.id)
      if (!wasPlayer) continue

      room.players = room.players.filter(p => p.id !== socket.id)

      if (room.hostId === socket.id) {
        clearTimeout(room.timer)
        io.to(roomCode).emit("room-closed")
        delete rooms[roomCode]
        return
      }

      io.to(roomCode).emit("room-update", room.players)
    }
    console.log("User disconnected:", socket.id)
  })
})

function sendQuestion(roomCode) {
  const room = rooms[roomCode]
  if (!room) return

  clearTimeout(room.timer)

  const currentQuestion = room.selectedQuestions[room.currentQuestionIndex]
  if (!currentQuestion) {
    endGame(roomCode)
    return
  }

  room.answeredPlayers = []

  io.to(roomCode).emit("new-question", {
    question: currentQuestion.question,
    options: currentQuestion.options,
    index: room.currentQuestionIndex + 1
  })

  room.timer = setTimeout(() => {
    endQuestion(roomCode)
  }, room.settings.timeLimit * 1000)
}

function endQuestion(roomCode) {
  const room = rooms[roomCode]
  if (!room) return

  clearTimeout(room.timer)

  const currentQuestion = room.selectedQuestions[room.currentQuestionIndex]

  io.to(roomCode).emit("question-ended", {
    correctIndex: currentQuestion.correctIndex,
    players: room.players
  })

  room.currentQuestionIndex++

  setTimeout(() => sendQuestion(roomCode), 3000)
}

function endGame(roomCode) {
  const room = rooms[roomCode]
  if (!room) return

  const leaderboard = [...room.players].sort((a, b) => b.score - a.score)

  io.to(roomCode).emit("game-over", { leaderboard })
  room.status = "finished"
}

server.listen(4000, () => {
  console.log("Server running on http://localhost:4000")
})
