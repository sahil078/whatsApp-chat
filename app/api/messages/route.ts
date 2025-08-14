import { type NextRequest, NextResponse } from "next/server"
import type { Message } from "@/types/message"

// Mock data - replace with actual database calls
const mockMessages: Message[] = [
  {
    id: "1",
    wa_id: "+1234567890",
    content: "Hello! How can I help you today?",
    timestamp: new Date("2024-01-15T10:00:00Z"),
    status: "read",
    isFromUser: false,
  },
  {
    id: "2",
    wa_id: "+1234567890",
    content: "Hi there! I need some assistance with my order.",
    timestamp: new Date("2024-01-15T10:05:00Z"),
    status: "read",
    isFromUser: true,
  },
  {
    id: "3",
    wa_id: "+1234567890",
    content: "Of course! Could you please provide your order number?",
    timestamp: new Date("2024-01-15T10:06:00Z"),
    status: "read",
    isFromUser: false,
  },
  {
    id: "4",
    wa_id: "+0987654321",
    content: "Good morning! Is your service available in my area?",
    timestamp: new Date("2024-01-15T09:30:00Z"),
    status: "delivered",
    isFromUser: true,
  },
  {
    id: "5",
    wa_id: "+0987654321",
    content: "Good morning! Yes, we cover most areas. What's your location?",
    timestamp: new Date("2024-01-15T09:35:00Z"),
    status: "sent",
    isFromUser: false,
  },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const wa_id = searchParams.get("wa_id")

  if (!wa_id) {
    return NextResponse.json({ error: "wa_id is required" }, { status: 400 })
  }

  // Filter messages for specific wa_id
  const messages = mockMessages.filter((msg) => msg.wa_id === wa_id)

  return NextResponse.json(messages)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { wa_id, content, timestamp } = body

    if (!wa_id || !content) {
      return NextResponse.json({ error: "wa_id and content are required" }, { status: 400 })
    }

    // Create new message
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      wa_id,
      content,
      timestamp: new Date(timestamp || Date.now()),
      status: "sent",
      isFromUser: true,
    }

    // In a real app, save to database here
    mockMessages.push(newMessage)

    // Simulate message status updates
    setTimeout(() => {
      newMessage.status = "delivered"
    }, 1000)

    setTimeout(() => {
      newMessage.status = "read"
    }, 3000)

    return NextResponse.json(newMessage)
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
