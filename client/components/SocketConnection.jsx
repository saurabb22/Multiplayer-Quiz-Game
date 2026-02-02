"use client"
import socket from "../lib/socket"
import { useEffect, useState } from "react"



export default function SocketConnection() {
    const [name, setName] = useState("")
    const [roomCode, setRoomCode] = useState("")
    const [players, setPlayers] = useState([])
    const [joined, setJoined] = useState(false)

    const [isHost, setIsHost] = useState(false);
    const [settings, setSettings] = useState({
        timeLimit: 10,
        categories: []
    })
    const [gameStarted, setGameStarted] = useState(false);

    const [question, setQuestion] = useState(null);
    // const [showAnswer, setShowAnswer] = useState(false);

    const [gameOver, setGameOver] = useState(false);
    const [leaderboard, setLeaderboard] = useState([]);


    const [correctAnswerIndex, setCorrectAnswerIndex] = useState(null);




    // const submitAnswer = (index) => {
    //     socket.emit("submit-answer", { roomCode, answerIndex: index })
    // }

    const submitAnswer = (index) => {
        socket.emit("submit-answer", { roomCode, answerIndex: index });
    };




    // useEffect(() => {
    //     socket.connect()

    //     socket.on("room-update", (players) => {
    //         setPlayers(players)
    //     })

    //     socket.on("room-closed", () => {
    //         alert("host left. Room closed.")
    //         window.location.reload()
    //     })

    //     socket.on("setting-updated", (settings) => {
    //         setSettings(settings)
    //     })

    //     // socket.on("game-started", () => {
    //     //     setGameStarted(true)
    //     // })

    //     socket.on("new-question", (data) => {
    //         setQuestion(data);
    //         setShowAnswer(false);
    //     });

    //     socket.on("question-ended", ({ correctIndex, players }) => {
    //         setShowAnswer(false);
    //         setPlayers(players);
    //     });

    //     socket.on("game-over", ({ leaderboard }) => {
    //         setLeaderboard(leaderboard);
    //         setGameOver(true);
    //         setQuestion(null);
    //     });


    //     return () => {
    //         socket.off("settings-updated");
    //         socket.off("game-started");
    //         socket.disconnect()
    //     }
    // }, [])


    useEffect(() => {
        socket.connect();

        socket.on("room-update", setPlayers);

        socket.on("room-closed", () => {
            alert("Host left. Room closed.");
            window.location.reload();
        });

        socket.on("setting-updated", setSettings);

        socket.on("game-started", () => {
            setGameStarted(true);
        });

        socket.on("new-question", (data) => {
            setQuestion(data);
            setCorrectAnswerIndex(null);
        });

        socket.on("question-ended", ({ correctIndex, players }) => {
            setCorrectAnswerIndex(correctIndex);
            setPlayers(players);
        });

        socket.on("game-over", ({ leaderboard }) => {
            setLeaderboard(leaderboard);
            setGameOver(true);
            setQuestion(null);
        });

        return () => {
            socket.off("room-update");
            socket.off("room-closed");
            socket.off("setting-updated");
            socket.off("game-started");
            socket.off("new-question");
            socket.off("question-ended");
            socket.off("game-over");
            socket.disconnect();
        };
    }, []);



    const createRoom = () => {
        socket.emit("create-room", { name }, (res) => {
            setRoomCode(res.roomCode)
            setPlayers(res.players)
            setJoined(true)
            setIsHost(true)
        })
    }
    const joinedRoom = () => {
        socket.emit("join-room", { roomCode, name }, (res) => {
            if (res.error) {
                return alert(res.error)
            }
            setPlayers(res.players)
            setJoined(true)
            setIsHost(false)
        })
    }
    const toggleCategory = (cat) => {
        setSettings(prev => ({
            ...prev,
            categories: prev.categories.includes(cat)
                ? prev.categories.filter(c => c !== cat)
                : [...prev.categories, cat]
        }));
    }

    const saveSettings = () => {
        socket.emit("set-settings", { roomCode, settings }, (res) => {
            if (res.error) alert(res.error)
        })
    }
    const startGame = () => {
        socket.emit("start-game", { roomCode }, (res) => {
            if (res.error) alert(res.error)
            if (res.success) setGameStarted(true)
        })
    }


    // with ui
    if (!joined) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow w-full max-w-sm space-y-4">
        <h2 className="text-2xl font-bold text-center">Join Quiz Game</h2>

        <input
          className="w-full border p-2 rounded"
          placeholder="Your name"
          onChange={(e) => setName(e.target.value)}
        />

        <button
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          onClick={createRoom}
        >
          Create Room
        </button>

        <input
          className="w-full border p-2 rounded uppercase"
          placeholder="Room Code"
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
        />

        <button
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
          onClick={joinedRoom}
        >
          Join Room
        </button>
      </div>
    </main>
  );
}


if (question) {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl shadow w-full max-w-2xl space-y-4">

        <h2 className="text-lg font-semibold text-gray-600">
          Question {question.index}
        </h2>

        <h3 className="text-xl font-bold">{question.question}</h3>

        <div className="grid grid-cols-1 gap-3">
          {question.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => submitAnswer(i)}
              disabled={isHost || correctAnswerIndex !== null}
              className={`p-3 rounded border text-left
                ${isHost || correctAnswerIndex !== null
                  ? "bg-gray-200 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"}
              `}
            >
              {opt}
            </button>
          ))}
        </div>

        {correctAnswerIndex !== null && (
          <p className="text-green-600 font-semibold">
            Correct Answer: {question.options[correctAnswerIndex]}
          </p>
        )}

        <div className="border-t pt-4">
          <h4 className="font-semibold mb-2">Scores</h4>
          <ul className="space-y-1">
            {players.map(p => (
              <li key={p.id} className="flex justify-between">
                <span>{p.name}</span>
                <span className="font-bold">{p.score}</span>
              </li>
            ))}
          </ul>
        </div>

        {isHost && (
          <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded">
            <h4 className="font-bold">👑 Host View</h4>
            <p>Players: {players.length}</p>
            <p>Question running…</p>
          </div>
        )}

      </div>
    </main>
  );
}

// with ui
// if (gameStarted) {
//   return (
//     <main className="min-h-screen flex items-center justify-center bg-gray-100">
//       <div className="bg-white p-6 rounded-xl shadow text-center space-y-2">
//         <h2 className="text-2xl font-bold">Game started 🎉</h2>
//         <p className="text-gray-600">Waiting for first question…</p>
//       </div>
//     </main>
//   );
// }



// with ui
return (
  <main className="min-h-screen bg-gray-100 flex items-center justify-center">
    <div className="bg-white p-6 rounded-xl shadow w-full max-w-lg space-y-4">

      <h2 className="text-xl font-bold">Room Code: {roomCode}</h2>

      <div>
        <h3 className="font-semibold mb-1">Players</h3>
        <ul className="space-y-1">
          {players.map(p => (
            <li key={p.id} className="flex justify-between">
              <span>{p.name}</span>
              <span>{p.score}</span>
            </li>
          ))}
        </ul>
      </div>

      {isHost && (
        <div className="border-t pt-4 space-y-3">
          <h3 className="font-bold">👑 Host Settings</h3>

          <select
            className="border p-2 rounded w-full"
            value={settings.timeLimit}
            onChange={e =>
              setSettings({ ...settings, timeLimit: Number(e.target.value) })
            }
          >
            <option value={5}>5 seconds</option>
            <option value={10}>10 seconds</option>
            <option value={15}>15 seconds</option>
          </select>

          <div className="flex flex-wrap gap-2">
            {["gk", "history", "geography", "math", "science", "bollywood"].map(cat => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-3 py-1 rounded border
                  ${settings.categories.includes(cat)
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200"}
                `}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
            onClick={saveSettings}
          >
            Save Settings
          </button>

          <button
            className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700"
            onClick={startGame}
          >
            Start Game
          </button>
        </div>
      )}
    </div>
  </main>
);



}