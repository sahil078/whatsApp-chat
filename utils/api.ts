import type { Message, ConversationsResponse, MessagesResponse } from "@/types/message"

const API_BASE_URL = "https://whatsapp-backend-afaq.onrender.com"

export const sendMessage = async (wa_id: string, text: string, to?: string, meta_msg_id?: string): Promise<Message> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/messages`, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wa_id,
        text,
        to,
        meta_msg_id,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to send message: ${response.status} ${errorText}`)
    }

    return response.json()
  } catch (error) {
    console.error("Send message error:", error)
    throw error
  }
}

export const testConnection = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      mode: "cors",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000), // 5 second timeout
    })
    return response.ok
  } catch (error) {
    console.error("Connection test failed:", error)
    return false
  }
}

export const getConversations = async (): Promise<ConversationsResponse> => {
  try {
    const isConnected = await testConnection()
    if (!isConnected) {
      console.warn("Backend server not reachable, using mock data")
      return {
        conversations: [
          {
            wa_id: "1234567890",
            lastMessage: {
              direction: "incoming",
              text: "Hello there!",
              type: "text",
              status: "delivered",
              timestamp: Date.now(),
            },
          },
          {
            wa_id: "0987654321",
            lastMessage: {
              direction: "outgoing",
              text: "How are you?",
              type: "text",
              status: "sent",
              timestamp: Date.now() - 3600000,
            },
          },
        ],
      }
    }

    const response = await fetch(`${API_BASE_URL}/api/conversations`, {
      method: "GET",
      mode: "cors",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Get conversations error:", error)

    console.warn("Falling back to mock conversations data")
    return {
      conversations: [
        {
          wa_id: "1234567890",
          lastMessage: {
            direction: "incoming",
            text: "Hello there!",
            type: "text",
            status: "delivered",
            timestamp: Date.now(),
          },
        },
        {
          wa_id: "0987654321",
          lastMessage: {
            direction: "outgoing",
            text: "How are you?",
            type: "text",
            status: "sent",
            timestamp: Date.now() - 3600000,
          },
        },
      ],
    }
  }
}

export const getMessages = async (wa_id: string): Promise<MessagesResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/messages/${wa_id}`, {
      method: "GET",
      mode: "cors",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Get messages error:", error)

    console.warn("Falling back to mock messages data")
    return {
      wa_id,
      messages: [
        {
          _id: "1",
          wa_id,
          text: "Hello! This is a mock message since the server is not available.",
          direction: "incoming",
          timestamp: Date.now() - 60000,
          status: "delivered",
          type: "text",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          _id: "2",
          wa_id,
          text: "The backend server on port 3001 seems to be unreachable.",
          direction: "outgoing",
          timestamp: Date.now(),
          status: "sent",
          type: "text",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    }
  }
}

export const simulateWebhook = async (envelopes: any[]): Promise<{ ok: boolean; items: any[] }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/webhook/simulate`, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(envelopes),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to simulate webhook: ${response.status} ${errorText}`)
    }

    return response.json()
  } catch (error) {
    console.error("Simulate webhook error:", error)
    throw error
  }
}
