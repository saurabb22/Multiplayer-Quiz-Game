"use client"
import socket from "../lib/socket"
import { useEffect } from "react"

export default function SocketConnection() {
    useEffect(() =>{
        socket.connect()

        socket.on("connect", ()=>{
            console.log("Connected to server"+socket.id)
        })

        return ()=> socket.disconnect()
    })
    return(
        <main className="p-[40px]">
            <h1>Quiz game</h1>
            <p>Check console for socket connection</p>
        </main>
    )
}