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
    useEffect(() => {
        socket.connect()

        socket.on("room-update", (players) => {
            setPlayers(players)
        })

        socket.on("room-closed", () => {
            alert("host left. Room closed.")
            window.location.reload()
        })

        socket.on("setting-updated", (settings) => {
            setSettings(settings)
        })

        socket.on("game-started", () => {
            setGameStarted(true)
        })

        return () => {
            socket.off("settings-updated");
            socket.off("game-started");
            socket.disconnect()
        }
    }, [])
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
        })
    }
    if (!joined) {
        return (
            <main>
                <h2>Join Quiz Game</h2>
                <input onChange={(e) => setName(e.target.value)} />
                <button onClick={createRoom}>Create Room</button>
                <input type="text" placeholder="Room code" onChange={(e) => (setRoomCode(e.target.value.toLocaleUpperCase()))} />
                <button onClick={joinedRoom}>Join</button>
            </main>
        )
    }

    if (gameStarted) {
        return (
            <main style={{ padding: 40 }}>
                <h2>Game Started</h2>
                <p>time perQuestoin: {settings.timeLimit}</p>
                <p>Categories: {settings.categories.length ? settings.categories.join(", ") : "All"}</p>
            </main>
        )
    }

    return (
        <main style={{ padding: 40 }}>
            <h2>RoomCode: {roomCode}</h2>
            <h3>Players:</h3>
            <ul>
                {players.map((p) => (
                    <li key={p.id}>{p.name}-{p.score}</li>
                ))}
            </ul>

            {isHost && (
                <>
                    <h3>Game setting (Host)</h3>
                    <label>Time Limit:
                        <select name="" id="" value={settings.timeLimit} onChange={e => setSettings({ ...settings, timeLimit: Number(e.target.value) })}>
                            <option value={5}>5s</option>
                            <option value={10}>10s</option>
                            <option value={15}>15s</option>
                        </select>
                    </label>

                    <h4>Cateogeries</h4>
                    {["general_knowledge ", "history ", "geography ", "math ", "science ", "bollywood "].map((cat) => (
                        <button key={cat} onClick={() => { toggleCategory(cat) }}>{cat}</button>
                    ))}
                    <br /><br />
                    <button onClick={saveSettings}>Save Settings</button>
                    <button onClick={startGame}>Start Game</button>
                </>
            )}
        </main>
    )
}