"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Smile } from "lucide-react"

interface SendMessageBoxProps {
  onSendMessage: (content: string) => void
  disabled?: boolean
}

export default function SendMessageBox({ onSendMessage, disabled = false }: SendMessageBoxProps) {
  const [message, setMessage] = useState("")

  const doSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage("")
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    doSend()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      doSend()
    }
  }

  return (
    <div className="border-t border-border bg-background p-4">
      <form onSubmit={(e) => e.preventDefault()} className="flex items-end space-x-2">
        <Button type="button" variant="ghost" size="icon" className="mb-2" disabled={disabled}>
          <Smile className="w-5 h-5" />
        </Button>

        <div className="flex-1">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="min-h-[40px] max-h-32 resize-none"
            disabled={disabled}
          />
        </div>

        <Button type="button" size="icon" onClick={handleSubmit as any} disabled={!message.trim() || disabled} className="mb-2">
          <Send className="w-5 h-5" />
        </Button>
      </form>
    </div>
  )
}
