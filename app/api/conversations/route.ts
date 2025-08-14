import { NextResponse } from "next/server"
import type { MessageThread } from "@/types/message"

// Mock data - replace with actual database calls
const mockConversations: MessageThread[] = [
  {
    wa_id: "+1234567890",
    userName: "John Doe",
    lastMessage: "Of course! Could you please provide your order number?",
    lastMessageTime: new Date("2024-01-15T10:06:00Z"),
    unreadCount: 0,
  },
  {
    wa_id: "+0987654321",
    userName: "Jane Smith",
    lastMessage: "Good morning! Yes, we cover most areas. What's your location?",
    lastMessageTime: new Date("2024-01-15T09:35:00Z"),
    unreadCount: 1,
  },
  {
    wa_id: "+1122334455",
    userName: "Mike Johnson",
    lastMessage: "Thank you for your help!",
    lastMessageTime: new Date("2024-01-14T16:20:00Z"),
    unreadCount: 0,
  },
  {
    wa_id: "+5566778899",
    lastMessage: "Is this service still available?",
    lastMessageTime: new Date("2024-01-14T14:15:00Z"),
    unreadCount: 2,
  },
  {
    wa_id: "+9988776655",
    userName: "Sarah Wilson",
    lastMessage: "Perfect! I'll take it.",
    lastMessageTime: new Date("2024-01-13T11:45:00Z"),
    unreadCount: 0,
  },
]

export async function GET() {
  // Sort conversations by last message time (most recent first)
  const sortedConversations = mockConversations.sort(
    (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime(),
  )

  return NextResponse.json(sortedConversations)
}
