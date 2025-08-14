"use client"

import { useState, useEffect } from "react"
import ChatList from "@/components/ChatList"
import ChatWindow from "@/components/ChatWindow"
import type { Message } from "@/types/message"
import { useToast } from "@/hooks/use-toast"

export default function ChatPage() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleChatSelect = (wa_id: string) => {
    setSelectedChat(wa_id)
  }

  const handleNewMessage = (message: Message) => {
    toast({
      title: "Message sent",
      description: "Your message has been delivered successfully.",
    })
  }

  // On mobile, show only chat list or chat window
  if (isMobile) {
    return (
      <div className="h-screen flex flex-col">
        {selectedChat ? (
          <div className="flex-1 flex flex-col">
            <div className="border-b border-border p-4 bg-background">
              <button
                onClick={() => setSelectedChat(null)}
                className="text-primary hover:text-primary/80 text-sm font-medium"
              >
                ← Back to chats
              </button>
            </div>
            <ChatWindow selectedChat={selectedChat} onNewMessage={handleNewMessage} />
          </div>
        ) : (
          <ChatList selectedChat={selectedChat} onChatSelect={handleChatSelect} />
        )}
      </div>
    )
  }

  // Desktop layout
  return (
    <div className="h-screen flex">
      <ChatList selectedChat={selectedChat} onChatSelect={handleChatSelect} />
      <ChatWindow selectedChat={selectedChat} onNewMessage={handleNewMessage} />
    </div>
  )
}
