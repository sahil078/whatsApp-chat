"use client"

import { useEffect, useRef } from "react"
import { io, type Socket } from "socket.io-client"
import type { SocketEvents } from "@/types/message"

export function useSocket(wa_id?: string) {
  const socketRef = useRef<Socket | null>(null)
  const listenersRef = useRef(new Map<string, Set<Function>>())

  useEffect(() => {
    if (!wa_id) return

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
      query: { wa_id },
    })

    socketRef.current = socket

    // Attach any queued listeners
    listenersRef.current.forEach((callbacks, event) => {
      callbacks.forEach((cb) => socket.on(event, cb as any))
    })

    socket.on("connect", () => {
      console.log("Connected to Socket.IO server")
    })

    socket.on("disconnect", () => {
      console.log("Disconnected from Socket.IO server")
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [wa_id])

  const on = <K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]) => {
    let set = listenersRef.current.get(event as string)
    if (!set) {
      set = new Set()
      listenersRef.current.set(event as string, set)
    }
    set.add(callback as any)
    if (socketRef.current) {
      socketRef.current.on(event as string, callback as any)
    }
  }

  const off = <K extends keyof SocketEvents>(event: K, callback?: SocketEvents[K]) => {
    const set = listenersRef.current.get(event as string)
    if (set) {
      if (callback) set.delete(callback as any)
      else set.clear()
    }
    if (socketRef.current) {
      socketRef.current.off(event as string, callback as any)
    }
  }

  return { socket: socketRef.current, on, off }
}
