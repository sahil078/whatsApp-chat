export interface Message {
  _id: string
  wa_id: string
  direction: "incoming" | "outgoing"
  type: "text" | "image" | "audio" | "video" | "document"
  text?: string
  media_url?: string
  from?: string
  to?: string
  msg_id?: string
  meta_msg_id?: string
  status: "sent" | "delivered" | "read" | "failed"
  timestamp: string | number
  createdAt: string
  updatedAt: string
}

export interface Conversation {
  wa_id: string
  avatar?: string
  lastMessage: {
    direction: "incoming" | "outgoing"
    text?: string
    type: "text" | "image" | "audio" | "video" | "document"
    status: "sent" | "delivered" | "read" | "failed"
    timestamp: string | number
    meta_msg_id?: string
    msg_id?: string
  }
}

export interface ConversationsResponse {
  conversations: Conversation[]
}

export interface MessagesResponse {
  wa_id: string
  messages: Message[]
}

export interface SocketEvents {
  "message:new": (message: Message) => void
  "message:status": (payload: { meta_msg_id?: string; msg_id?: string; status: string }) => void
}
