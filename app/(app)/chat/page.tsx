'use client'

import { ChatWindow } from '@/components/chat/ChatWindow'
import { PageHeader } from '@/components/shared/ui'
import { useApp } from '@/lib/store'

export default function ChatPage() {
  const { state } = useApp()
  const partnerName = state.partner.nickname || 'your partner'

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Chat"
        title="Your private little corner"
        subtitle={`A quiet place for the two of you — little hellos, photos and “thinking of you”s with ${partnerName}. Nothing here is ever shared anywhere else.`}
      />
      <ChatWindow />
    </div>
  )
}
