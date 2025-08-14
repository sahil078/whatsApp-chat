"use client"

import { useState, useEffect } from "react"
import type { Conversation } from "@/types/message"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { getConversations } from "@/utils/api"
import { formatDistanceToNow } from "date-fns"

const USER_AVATAR = "/uifaces-popular-image.jpg"

interface ChatListProps {
  selectedChat: string | null
  onChatSelect: (wa_id: string) => void
}

export default function ChatList({ selectedChat, onChatSelect }: ChatListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setError(null)
        const data = await getConversations()
        setConversations(data?.conversations || [])
      } catch (error) {
        console.error("Failed to fetch conversations:", error)
        setError("Failed to load conversations")
        setConversations([])
      } finally {
        setLoading(false)
      }
    }

    fetchConversations()
  }, [])

  const getInitials = (wa_id: string) => {
    return wa_id.slice(-2).toUpperCase()
  }

  const formatTimestamp = (timestamp: string | number) => {
    try {
      const date = typeof timestamp === "string" ? new Date(timestamp) : new Date(timestamp * 1000)
      return formatDistanceToNow(date, { addSuffix: true })
    } catch {
      return "Unknown"
    }
  }

  const getDisplayText = (lastMessage: Conversation["lastMessage"]) => {
    if (!lastMessage) return "No messages"
    if (lastMessage.text) return lastMessage.text
    if (lastMessage.type === "image") return "📷 Image"
    if (lastMessage.type === "audio") return "🎵 Audio"
    if (lastMessage.type === "video") return "🎥 Video"
    if (lastMessage.type === "document") return "📄 Document"
    return "Message"
  }

  if (loading) {
    return (
      <div className="w-full md:w-80 bg-background border-r border-border">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-semibold">Chats</h1>
        </div>
        <div className="p-4">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full md:w-80 bg-background border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border bg-muted/30">
        <h1 className="text-xl font-semibold">Chats</h1>
      </div>

      <ScrollArea className="flex-1">
        {error ? (
          <div className="p-4 text-center">
            <p className="text-muted-foreground">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-primary hover:text-primary/80 text-sm"
            >
              Try again
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-muted-foreground">No conversations yet</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {conversations.map((conversation) => (
              <div
                key={conversation.wa_id}
                onClick={() => onChatSelect(conversation.wa_id)}
                className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
                  selectedChat === conversation.wa_id ? "bg-muted" : ""
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage
                      src={conversation.avatar || USER_AVATAR}
                      onError={(e) => (e.currentTarget.src = USER_AVATAR)}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getInitials(conversation.wa_id)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium truncate">{conversation.wa_id}</h3>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(conversation.lastMessage?.timestamp || Date.now())}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.lastMessage?.direction === "outgoing" && "✓ "}
                        {getDisplayText(conversation.lastMessage)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
