'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { HeartHandshake, ImagePlus, MessageCircle, Paperclip, Send, Smile, SmilePlus, Sparkles, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '@/components/shared/ui'
import { useApp } from '@/lib/store'
import type { Message } from '@/lib/types'
import { cn, compareIsoTimestamps, formatTime, todayISO } from '@/lib/utils'

const QUICK_EMOJIS = ['😊', '💗', '🥰', '😂', '🎉', '🌸', '✨', '🙌', '🥺', '🔥']
const REACTIONS = ['❤️', '😂', '🥹', '⭐']

function dayKey(iso: string) {
  return new Date(iso).toISOString().slice(0, 10)
}

function dayLabel(iso: string) {
  const key = dayKey(iso)
  if (key === todayISO()) return 'Today'
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

export function ChatWindow() {
  const { state, typing, isLiveSession, partnerOnline, onChatOpened, onChatClosed, sendMessage, reactToMessage, toast } = useApp()
  const [draft, setDraft] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [reactionFor, setReactionFor] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const connected = state.partner.status === 'connected'
  const partnerName = state.partner.nickname || 'Partner'
  const myName = state.profile.nickname || state.profile.name
  const messages = [...state.messages].sort((a, b) => {
    const cmp = compareIsoTimestamps(a.at, b.at)
    return cmp !== 0 ? cmp : a.id.localeCompare(b.id)
  })
  const lastMine = [...messages].reverse().find((message) => message.from === 'me')
  const sharedCount = state.goals.filter((goal) => goal.owner === 'shared').length

  useEffect(() => {
    onChatOpened()
    return () => onChatClosed()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages.length, typing])

  const submit = () => {
    const text = draft.trim()
    if (!text) return
    sendMessage(text)
    setDraft('')
    setEmojiOpen(false)
    inputRef.current?.focus()
  }

  const onFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast('Only image attachments are supported in this demo.', 'warn')
      return
    }
    if (file.size > 350_000) {
      sendMessage(`Shared ${file.name}`, { name: file.name })
      toast('Image is a little large for demo storage — sent as a file note instead.', 'info')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined
      sendMessage('', { name: file.name, dataUrl })
    }
    reader.readAsDataURL(file)
  }

  const renderBubble = (message: Message) => {
    const mine = message.from === 'me'
    const showReactionBar = reactionFor === message.id
    return (
      <div key={message.id} className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}>
        {!mine && <Avatar src={state.partner.avatar} name={partnerName} size="xs" ring={false} className="mb-4" />}
        <div className={cn('group flex max-w-[82%] flex-col sm:max-w-[70%]', mine ? 'items-end' : 'items-start')}>
          <div
            className={cn(
              'relative rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-[0_10px_24px_-22px_rgba(84,52,127,0.7)]',
              mine ? 'rounded-br-md bg-her text-white' : 'rounded-bl-md border border-white bg-white text-ink',
            )}
          >
            {message.attachment && (
              <div className="mb-1.5">
                {message.attachment.dataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={message.attachment.dataUrl} alt={message.attachment.name} className="max-h-52 w-auto rounded-xl object-cover" />
                ) : (
                  <span className={cn('inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold', mine ? 'bg-white/20' : 'bg-muted')}>
                    <Paperclip className="size-3.5" aria-hidden /> {message.attachment.name}
                  </span>
                )}
              </div>
            )}
            {message.text && <p className="break-words whitespace-pre-wrap text-pretty">{message.text}</p>}
            {message.reaction && (
              <span className="absolute -bottom-3 left-2 rounded-full border border-white bg-white px-1.5 py-0.5 text-xs shadow-sm" aria-label={`Reaction: ${message.reaction}`}>
                {message.reaction}
              </span>
            )}
          </div>

          <div className={cn('mt-1.5 flex items-center gap-2 px-1 text-[10px] font-bold text-muted-foreground', mine ? 'flex-row-reverse' : 'flex-row')}>
            <span>{formatTime(message.at)}</span>
            {mine && lastMine?.id === message.id && (
              <span className={cn(message.seen ? 'text-us-deep' : 'text-muted-foreground')}>{message.seen ? 'Seen' : 'Sent'}</span>
            )}
            <button
              type="button"
              onClick={() => setReactionFor(showReactionBar ? null : message.id)}
              aria-label={`React to message: ${message.text || 'attachment'}`}
              aria-expanded={showReactionBar}
              className="grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-her-deep sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <SmilePlus className="size-3.5" aria-hidden />
            </button>
          </div>

          <AnimatePresence>
            {showReactionBar && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.95 }}
                className="mt-1.5 flex items-center gap-0.5 rounded-full border border-border bg-white p-1 shadow-lg"
              >
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      reactToMessage(message.id, emoji)
                      setReactionFor(null)
                    }}
                    aria-label={`React with ${emoji}`}
                    className="grid size-8 place-items-center rounded-full text-base transition-colors hover:bg-her-soft"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white bg-white/80 shadow-[0_28px_70px_-46px_rgba(118,81,165,0.65)] backdrop-blur-sm">
      <div className="grid h-[calc(100dvh-15rem)] min-h-[520px] max-h-[780px] lg:grid-cols-[18rem_1fr]">
        {/* Conversation panel */}
        <aside className="hidden flex-col border-r border-border/70 bg-gradient-to-b from-her-soft/60 to-white/60 lg:flex" aria-label="Conversations">
          <div className="px-4 pt-4 pb-2">
            <h2 className="text-sm font-black tracking-wide text-muted-foreground uppercase">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto px-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white bg-white p-3 shadow-[0_12px_30px_-24px_rgba(118,81,165,0.6)]">
              <span className="relative">
                <Avatar src={state.partner.avatar} name={partnerName} size="md" />
                {connected && (
                  <span
                    className={cn(
                      'absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-white',
                      partnerOnline ? 'bg-us-bar' : 'bg-muted-foreground/50',
                    )}
                    aria-hidden
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-ink">{connected ? partnerName : 'No partner yet'}</p>
                <p className="truncate text-xs font-semibold text-muted-foreground">
                  {typing ? 'typing…' : connected ? (messages.length ? messages[messages.length - 1].text || 'Sent an image' : 'Say hello!') : 'Connect to chat'}
                </p>
              </div>
            </div>

            <Link
              href="/our-dreams"
              className="mt-2.5 flex items-center gap-3 rounded-2xl border border-transparent p-3 transition-colors hover:border-us-soft hover:bg-us-soft/50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-us-soft text-us-deep">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold text-ink">Our shared space</span>
                <span className="block text-xs font-semibold text-muted-foreground">{sharedCount} shared goal{sharedCount === 1 ? '' : 's'}</span>
              </span>
            </Link>

            <div className="mt-4 rounded-2xl bg-lav-soft/70 p-3">
              <p className="text-xs leading-relaxed font-semibold text-purple-deep">
                {isLiveSession
                  ? 'Live chat synced with your partner’s babysteps. app. Messages refresh automatically.'
                  : 'Sign in with your babysteps. account to send and receive real messages with your partner.'}
              </p>
            </div>
          </div>
          <div className="border-t border-border/70 p-4">
            <div className="flex items-center gap-2.5">
              <Avatar src={state.profile.avatar} name={myName} size="sm" ring={false} />
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-ink">{myName}</p>
                <p className="flex items-center gap-1 text-[11px] font-semibold text-us-deep">
                  <span className="size-1.5 rounded-full bg-us-bar" aria-hidden /> Online
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Message panel */}
        <section className="flex min-h-0 flex-col" aria-label={`Chat with ${partnerName}`}>
          <header className="flex items-center gap-3 border-b border-border/70 bg-white/80 px-4 py-3">
            <span className="relative">
              <Avatar src={connected ? state.partner.avatar : undefined} name={partnerName} size="sm" />
              {connected && (
                <span
                  className={cn(
                    'absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-white',
                    partnerOnline ? 'bg-us-bar' : 'bg-muted-foreground/50',
                  )}
                  aria-hidden
                />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-ink">{connected ? partnerName : 'Your private chat'}</p>
              <p className="text-[11px] font-semibold text-muted-foreground" aria-live="polite">
                {typing
                  ? `${partnerName} is typing…`
                  : !connected
                    ? 'Connect a partner to start chatting'
                    : !isLiveSession
                      ? 'Sign in to enable live chat'
                      : partnerOnline
                        ? 'Online · your messages stay between you two'
                        : 'Offline · messages will deliver when they open the app'}
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-her-soft text-her-deep">
              <HeartHandshake className="size-4" aria-hidden />
            </span>
          </header>

          {!connected ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-her-soft to-lav-soft text-her-deep">
                <MessageCircle className="size-7" aria-hidden />
              </span>
              <div>
                <p className="font-extrabold text-ink">A quiet chat, waiting for two</p>
                <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground text-pretty">
                  Once your partner accepts your invitation, this is where you will talk, share photos and send little hellos.
                </p>
              </div>
              <Link
                href="/connect"
                className="inline-flex h-10 items-center rounded-full bg-her px-5 text-sm font-extrabold text-white shadow-[0_12px_24px_-14px_rgba(244,91,154,0.95)] transition-transform hover:bg-her/90 active:scale-[0.98]"
              >
                {state.partner.status === 'pending' ? 'View invitation' : 'Connect your partner'}
              </Link>
            </div>
          ) : (
            <>
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-cream/50 to-her-soft/25 px-4 py-4" role="log" aria-label="Messages" aria-live="polite">
                {messages.length === 0 && (
                  <div className="mx-auto mt-8 max-w-xs rounded-2xl border border-dashed border-border bg-white/70 px-4 py-5 text-center">
                    <p className="text-sm font-extrabold text-ink">Say the first hello</p>
                    <p className="mt-1 text-xs text-muted-foreground">Even a tiny “thinking of you” counts.</p>
                  </div>
                )}
                {messages.map((message, index) => {
                  const previous = messages[index - 1]
                  const showDay = !previous || dayKey(previous.at) !== dayKey(message.at)
                  return (
                    <div key={message.id}>
                      {showDay && (
                        <div className="my-3 flex items-center gap-3">
                          <span className="h-px flex-1 bg-border" />
                          <span className="rounded-full bg-white px-3 py-1 text-[10px] font-extrabold text-muted-foreground shadow-sm">{dayLabel(message.at)}</span>
                          <span className="h-px flex-1 bg-border" />
                        </div>
                      )}
                      {renderBubble(message)}
                    </div>
                  )
                })}

                <AnimatePresence>
                  {typing && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="flex items-end gap-2"
                    >
                      <Avatar src={state.partner.avatar} name={partnerName} size="xs" ring={false} />
                      <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white bg-white px-3.5 py-3 shadow-sm" aria-label={`${partnerName} is typing`}>
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            className="size-1.5 rounded-full bg-her/70"
                            animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                          />
                        ))}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="border-t border-border/70 bg-white/90 px-3 py-3">
                <div className="relative">
                  <AnimatePresence>
                    {emojiOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        className="absolute bottom-14 left-0 z-20 flex max-w-[17rem] flex-wrap gap-0.5 rounded-2xl border border-border bg-white p-2 shadow-xl"
                        role="group"
                        aria-label="Pick an emoji"
                      >
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              setDraft((current) => `${current}${emoji}`)
                              setEmojiOpen(false)
                              inputRef.current?.focus()
                            }}
                            className="grid size-9 place-items-center rounded-xl text-lg transition-colors hover:bg-her-soft"
                            aria-label={`Insert ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setEmojiOpen(false)}
                          aria-label="Close emoji picker"
                          className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-muted"
                        >
                          <X className="size-4" aria-hidden />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      submit()
                    }}
                    className="flex items-center gap-1.5 rounded-2xl border border-input bg-white p-1.5 focus-within:border-her focus-within:ring-3 focus-within:ring-her/15"
                  >
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={onFile} className="sr-only" aria-hidden tabIndex={-1} />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Attach an image"
                      title="Attach an image"
                      className="grid size-9 shrink-0 place-items-center rounded-full text-purple/80 transition-colors hover:bg-lav-soft hover:text-purple-deep"
                    >
                      <ImagePlus className="size-[18px]" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmojiOpen((open) => !open)}
                      aria-label="Open emoji picker"
                      aria-expanded={emojiOpen}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-purple/80 transition-colors hover:bg-lav-soft hover:text-purple-deep"
                    >
                      <Smile className="size-[18px]" aria-hidden />
                    </button>
                    <label htmlFor="chat-message" className="sr-only">
                      Write a message to {partnerName}
                    </label>
                    <input
                      id="chat-message"
                      ref={inputRef}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                          event.preventDefault()
                          submit()
                        }
                      }}
                      placeholder={`Message ${partnerName}…`}
                      autoComplete="off"
                      maxLength={600}
                      className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm font-semibold text-ink outline-none placeholder:font-medium placeholder:text-muted-foreground/70"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      aria-label="Send message"
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-her text-white shadow-[0_10px_20px_-12px_rgba(244,91,154,0.95)] transition-all hover:bg-her/90 active:scale-95 disabled:opacity-40"
                    >
                      <Send className="size-4" aria-hidden />
                    </button>
                  </form>
                </div>
                <p className="mt-1.5 px-1 text-[10px] font-semibold text-muted-foreground">
                  Enter to send · synced live with the babysteps. mobile app
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
