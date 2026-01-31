"use client"
import socket from "../lib/socket"
import { useEffect, useState } from "react"


export default function SocketConnection() {
    const [name, setName] = useState("")
    const [roomCode, setRoomCode] = useState("")
    const [players, setPlayers] = useState([])
    const [joined, setJoined] = useState(false)
    useEffect(() =>{
        socket.connect()

        socket.on("room-update", (players)=>{
            setPlayers(players)
        })

        socket.on("room-closed", ()=>{
            alert("host left. Room closed.")
            window.location.reload()
        })
        
        return ()=> socket.disconnect()
    },[])
    const createRoom = ()=>{
        socket.emit("create-room", {name}, (res)=>{
            setRoomCode(res.roomCode)     
            setPlayers(res.players)
            setJoined(true)       
        })
    }
    const joinedRoom = ()=>{
        socket.emit("join-room", {roomCode, name}, (res)=>{
            if(res.error){
                return alert(res.error)
            }
            setPlayers(res.players)
            setJoined(true)
        })
    }
    if(!joined){
        return (
            <main>
                <h2>Join Quiz Game</h2>
                <input placeholder="your name" onChange={(e)=> setName(e.target.value)}/>
                <button onClick={createRoom}>Create Room</button>
                <input type="text" placeholder="Room code" onChange={(e)=>(setRoomCode(e.target.value.toLocaleUpperCase()))} />
                <button onClick={joinedRoom}>Join</button>
            </main>
        )
    }

    return(
        <main>
            <h2>RoomCode: {roomCode}</h2>
            <h3>Players:</h3>
            <ul>
                {players.map((p)=>(
                    <li key={p.id}>{p.name}-{p.score}</li>
                ))}
            </ul>
        </main>
    )
}