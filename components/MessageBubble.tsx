"use client"

import type { Message } from "@/types/message"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, CheckCheck, X } from "lucide-react"
import { format } from "date-fns"

const USER_AVATAR = "/uifaces-popular-image.jpg"
const CONTACT_AVATAR = "/uifaces-popular-image (1).jpg"

interface MessageBubbleProps {
  message: Message
  showAvatar?: boolean
}

export default function MessageBubble({ message, showAvatar = false }: MessageBubbleProps) {
  const isFromUser = message.direction === "outgoing"

  const getStatusIcon = () => {
    switch (message.status) {
      case "sent":
        return <Check className="w-4 h-4" />
      case "delivered":
        return <CheckCheck className="w-4 h-4" />
      case "read":
        return <CheckCheck className="w-4 h-4 text-blue-500" />
      case "failed":
        return <X className="w-4 h-4 text-red-500" />
      default:
        return null
    }
  }

  const renderMessageContent = () => {
    switch (message.type) {
      case "text":
        return <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>
      case "image":
        return (
          <div>
            {message.media_url && (
              <img
                src={message.media_url || "/placeholder.svg"}
                alt="Shared image"
                className="max-w-full h-auto rounded mb-2 shadow-sm"
              />
            )}
            {message.text && <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>}
          </div>
        )
      case "audio":
        return (
          <div>
            {message.media_url && (
              <audio controls className="mb-2">
                <source src={message.media_url} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            )}
            {message.text && <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>}
          </div>
        )
      case "video":
        return (
          <div>
            {message.media_url && (
              <video controls className="max-w-full h-auto rounded mb-2 shadow-sm">
                <source src={message.media_url} type="video/mp4" />
                Your browser does not support the video element.
              </video>
            )}
            {message.text && <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>}
          </div>
        )
      case "document":
        return (
          <div>
            {message.media_url && (
              <a
                href={message.media_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-blue-500 hover:text-blue-600 mb-2"
              >
                <span>📄</span>
                <span className="text-sm underline">Download Document</span>
              </a>
            )}
            {message.text && <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>}
          </div>
        )
      default:
        return <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.text || "Unsupported message type"}</p>
    }
  }

  const formatTimestamp = (timestamp: string | number) => {
    const date = typeof timestamp === "string" ? new Date(timestamp) : new Date(timestamp * 1000)
    return format(date, "HH:mm")
  }

  return (
    <div className={`flex items-end space-x-2 mb-3 animate-in fade-in slide-in-from-bottom-1 ${isFromUser ? "justify-end" : "justify-start"}`}>
      {!isFromUser && showAvatar && (
        <Avatar className="w-8 h-8">
          <AvatarImage src={CONTACT_AVATAR} onError={(e) => (e.currentTarget.src = CONTACT_AVATAR)} />
          <AvatarFallback className="bg-muted text-muted-foreground text-xs">
            {message.wa_id.slice(-2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm ring-1 ring-black/0 ${
          isFromUser
            ? "bg-primary text-primary-foreground rounded-br-none"
            : "bg-muted text-foreground rounded-bl-none"
        }`}
      >
        {renderMessageContent()}

        <div
          className={`flex items-center justify-end space-x-1 mt-1 ${
            isFromUser ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          <span className="text-[10px] tracking-wide uppercase opacity-70">{formatTimestamp(message.timestamp)}</span>
          {isFromUser && <div className="flex items-center">{getStatusIcon()}</div>}
        </div>
      </div>

      {isFromUser && showAvatar && (
        <Avatar className="w-8 h-8">
          <AvatarImage src={USER_AVATAR} onError={(e) => (e.currentTarget.src = USER_AVATAR)} />
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">You</AvatarFallback>
        </Avatar>
      )}
    </div>
  )
}
