"use client"

import { useState, useEffect, useRef } from "react"
import type { Message } from "@/types/message"
import MessageBubble from "./MessageBubble"
import SendMessageBox from "./SendMessageBox"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MoreVertical, Phone, Video, Search, Wifi, WifiOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getMessages, sendMessage, testConnection } from "@/utils/api"
import { useSocket } from "@/hooks/useSocket"

const CONTACT_AVATAR = "/uifaces-popular-image (1).jpg"

interface ChatWindowProps {
  selectedChat: string | null
  onNewMessage?: (message: Message) => void
}

export default function ChatWindow({ selectedChat, onNewMessage }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [isConnected, setIsConnected] = useState(true)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const seenKeysRef = useRef<Set<string>>(new Set())

  const { on, off } = useSocket(selectedChat ?? undefined)

  const getMessageKey = (m: Message) => {
    return (
      m.meta_msg_id ||
      m.msg_id ||
      m._id ||
      `${m.direction || ""}:${m.text || ""}:${typeof m.timestamp === "string" ? m.timestamp : String(m.timestamp)}`
    )
  }

  const upsertMessage = (incoming: Message) => {
    const key = getMessageKey(incoming)
    setMessages((prev) => {
      // Replace matching temp by content/direction when necessary
      const tempIndex = prev.findIndex((m) => m._id?.startsWith?.("temp-") && m.text === incoming.text && m.direction === incoming.direction)
      if (tempIndex !== -1) {
        const next = [...prev]
        next[tempIndex] = incoming
        seenKeysRef.current.add(key)
        return next
      }

      // Find existing by key
      const idx = prev.findIndex((m) => getMessageKey(m) === key)
      if (idx !== -1) {
        const next = [...prev]
        next[idx] = { ...next[idx], ...incoming }
        seenKeysRef.current.add(key)
        return next
      }

      if (seenKeysRef.current.has(key)) return prev
      seenKeysRef.current.add(key)
      return [...prev, incoming]
    })
  }

  useEffect(() => {
    if (selectedChat) {
      // Reset state when switching chats to avoid cross-chat dedupe
      setMessages([])
      seenKeysRef.current = new Set()
      fetchMessages()
    }
  }, [selectedChat])

  useEffect(() => {
    const checkConnection = async () => {
      const connected = await testConnection()
      setIsConnected(connected)
    }
    
    checkConnection()
    const interval = setInterval(checkConnection, 30000)
    
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!selectedChat) return

    const handleIncoming = (message: Message) => {
      if (message.wa_id !== selectedChat) return
      upsertMessage(message)
    }

    const handleStatus = (payload: { meta_msg_id?: string; msg_id?: string; status: string }) => {
      setMessages((prev) =>
        prev.map((m) => {
          const matchesMeta = payload.meta_msg_id && m.meta_msg_id && m.meta_msg_id === payload.meta_msg_id
          const matchesMsg = payload.msg_id && m.msg_id && m.msg_id === payload.msg_id
          if (matchesMeta || matchesMsg) {
            return { ...m, status: payload.status as Message["status"], updatedAt: new Date().toISOString() }
          }
          return m
        }),
      )
    }

    on("message:new", handleIncoming)
    on("message:status", handleStatus)

    return () => {
      off("message:new", handleIncoming)
      off("message:status", handleStatus)
    }
  }, [selectedChat])

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        // @ts-ignore
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const fetchMessages = async () => {
    if (!selectedChat) return

    setLoading(true)
    try {
      const data = await getMessages(selectedChat)
      // De-duplicate and set
      const uniq: Message[] = []
      for (const m of data.messages) {
        const key = getMessageKey(m)
        if (seenKeysRef.current.has(key)) continue
        seenKeysRef.current.add(key)
        uniq.push(m)
      }
      setMessages(uniq)
    } catch (error) {
      console.error("Failed to fetch messages:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!selectedChat || sending) return

    setSending(true)

    const tempMessage: Message = {
      _id: `temp-${Date.now()}`,
      wa_id: selectedChat,
      direction: "outgoing",
      type: "text",
      text,
      timestamp: Date.now(),
      status: "sent",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Add temp once
    upsertMessage(tempMessage)

    try {
      const sentMessage = await sendMessage(selectedChat, text)

      // Update temp message with identifiers/status; rely on socket for final authoritative message
      setMessages((prev) =>
        prev.map((m) =>
          m._id === tempMessage._id
            ? {
                ...m,
                status: sentMessage.status || m.status,
                meta_msg_id: sentMessage.meta_msg_id || m.meta_msg_id,
                msg_id: sentMessage.msg_id || m.msg_id,
              }
            : m,
        ),
      )

      onNewMessage?.(sentMessage)
    } catch (error) {
      console.error("Failed to send message:", error)
      // Remove temp message on error
      setMessages((prev) => prev.filter((msg) => msg._id !== tempMessage._id))
    } finally {
      setSending(false)
    }
  }

  const getInitials = (wa_id: string) => {
    return wa_id.slice(-2).toUpperCase()
  }

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/20">
        <div className="text-center">
          <div className="w-64 h-64 mx-auto mb-8 opacity-20">
            <img src="/placeholder.svg?height=256&width=256" alt="WhatsApp Web" className="w-full h-full" />
          </div>
          <h2 className="text-2xl font-light text-muted-foreground mb-2">WhatsApp Web</h2>
          <p className="text-muted-foreground">Select a chat to start messaging</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="border-b border-border bg-gradient-to-r from-primary/10 to-background p-4 sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 shadow-sm">
              <AvatarImage src={CONTACT_AVATAR} onError={(e) => (e.currentTarget.src = CONTACT_AVATAR)} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(selectedChat)}
              </AvatarFallback>
            </Avatar>

            <div>
              <h2 className="font-medium">{selectedChat}</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                Click here for contact info
                {!isConnected && (
                  <span className="flex items-center gap-1 text-orange-600 text-xs">
                    <WifiOff className="w-3 h-3" />
                    Offline
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon">
              <Search className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea
        ref={scrollAreaRef}
        className="flex-1 [background-image:radial-gradient(circle_at_1px_1px,theme(colors.muted.DEFAULT)_1px,transparent_0)] [background-size:14px_14px]"
      >
        <div className="p-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={`loading-skeleton-${i}`} className="animate-pulse">
                  <div className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
                    <div className="bg-muted rounded-lg p-3 max-w-xs">
                      <div className="h-4 bg-muted-foreground/20 rounded mb-2"></div>
                      <div className="h-3 bg-muted-foreground/20 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
              {!isConnected && (
                <p className="text-xs text-orange-600 mt-2">
                  Using mock data - backend server not available
                </p>
              )}
            </div>
          ) : (
            messages.map((message, index) => {
              const showAvatar = index === 0 || messages[index - 1].direction !== message.direction

              return <MessageBubble key={`${getMessageKey(message)}-${index}`} message={message} showAvatar={showAvatar} />
            })
          )}
        </div>
      </ScrollArea>

      {/* Send Message Box */}
      <SendMessageBox onSendMessage={handleSendMessage} disabled={sending} />
    </div>
  )
}
