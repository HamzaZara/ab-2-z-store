import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FaComments, FaTimes, FaPaperPlane, FaPaperclip } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-toastify'
import { setChatOpen } from '../../redux/slices/uiSlice'
import { chatDb, isSupabaseConfigured } from '../../services/supabase'

const FAQ_CHIPS = [
  'Where is my order?',
  'What are shipping times?',
  'How do I return an item?',
  'Do you offer COD?',
]

function mapMsg(row) {
  return {
    id: row.id,
    from: row.is_admin ? 'agent' : 'user',
    text: row.body,
  }
}

export default function ChatWidget() {
  const open = useSelector((s) => s.ui.chatOpen)
  const user = useSelector((s) => s.auth.user)
  const dispatch = useDispatch()
  const [messages, setMessages] = useState([
    { id: 'welcome', from: 'agent', text: 'Hi! Welcome to AB-2-Z Store. Ask us anything.' },
  ])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [online] = useState(true)
  const [unread, setUnread] = useState(0)
  const endRef = useRef(null)
  const openRef = useRef(open)
  const conversationId = chatDb.conversationIdForUser(user?.id)

  useEffect(() => {
    openRef.current = open
  }, [open])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (open) setUnread(0)
  }, [open])

  useEffect(() => {
    let unsub = () => {}
    async function load() {
      if (!isSupabaseConfigured) return
      try {
        const rows = await chatDb.listMessages(conversationId)
        if (rows.length) {
          setMessages([
            { id: 'welcome', from: 'agent', text: 'Hi! Welcome to AB-2-Z Store. Ask us anything.' },
            ...rows.map(mapMsg),
          ])
        }
        unsub = chatDb.subscribe(conversationId, (row) => {
          setMessages((m) => {
            if (m.some((x) => x.id === row.id)) return m
            return [...m, mapMsg(row)]
          })
          if (row.is_admin && !openRef.current) setUnread((u) => u + 1)
        })
      } catch {
        /* offline-friendly */
      }
    }
    load()
    return () => unsub()
  }, [conversationId])

  const sendMessage = async (raw) => {
    const value = raw.trim()
    if (!value) return
    setText('')
    const optimistic = { id: `tmp-${Date.now()}`, from: 'user', text: value }
    setMessages((m) => [...m, optimistic])

    if (!isSupabaseConfigured) {
      setTyping(true)
      setTimeout(() => {
        setTyping(false)
        setMessages((m) => [
          ...m,
          {
            id: Date.now() + 1,
            from: 'agent',
            text: 'Thanks for your message. Our team will reply during business hours. Email kabhishek144@yahoo.com or call +353 87 180 4119.',
          },
        ])
      }, 800)
      return
    }

    try {
      const saved = await chatDb.send({
        conversationId,
        senderId: user?.id || null,
        body: value,
        isAdmin: false,
      })
      setMessages((m) => m.map((x) => (x.id === optimistic.id ? mapMsg(saved) : x)))
    } catch (e) {
      toast.error(e.message || 'Could not send message')
    }
  }

  const send = (e) => {
    e.preventDefault()
    sendMessage(text)
  }

  const onFileUpload = () => {
    toast.info('Attach files via Support tickets for order-related documents.')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dispatch(setChatOpen(!open))}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-copper text-white shadow-lg transition hover:scale-105 hover:bg-copper-dark"
        aria-label="Live chat"
      >
        {open ? <FaTimes size={20} /> : <FaComments size={22} />}
        {!open && unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-xs">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-24 right-5 z-[60] flex h-[460px] w-[min(100vw-2rem,360px)] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl dark:border-sand/15 dark:bg-ink-soft"
          >
            <div className="flex items-center justify-between bg-ink px-4 py-3 text-sand">
              <div>
                <p className="font-semibold">AB-2-Z Support</p>
                <p className="flex items-center gap-1.5 text-xs text-sand/70">
                  <span className={`h-2 w-2 rounded-full ${online ? 'bg-green-400' : 'bg-steel'}`} />
                  {online ? 'Online' : 'Offline'}
                </p>
              </div>
              <button type="button" onClick={() => dispatch(setChatOpen(false))} aria-label="Close chat">
                <FaTimes />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-mist/40 p-4 dark:bg-ink/40">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    m.from === 'user'
                      ? 'ml-auto rounded-br-md bg-copper text-white'
                      : 'rounded-bl-md bg-white dark:bg-ink'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {typing && (
                <div className="w-fit rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs text-steel dark:bg-ink">
                  Typing…
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-ink/10 px-3 pt-2 dark:border-sand/10">
              {FAQ_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="rounded-full border border-ink/10 px-2.5 py-1 text-[11px] text-steel hover:border-copper hover:text-copper dark:border-sand/20"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={send} className="flex gap-2 border-t border-ink/10 p-3 dark:border-sand/10">
              <button
                type="button"
                onClick={onFileUpload}
                className="btn-secondary !px-3"
                aria-label="Attach file"
                title="Attach file"
              >
                <FaPaperclip />
              </button>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message…"
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary !px-3" aria-label="Send">
                <FaPaperPlane />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
