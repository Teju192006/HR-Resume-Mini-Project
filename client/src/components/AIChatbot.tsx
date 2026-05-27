import { useState, useRef, useEffect, useCallback } from 'react'
import { MessageCircle, X, Send, Loader2, Bot, User, Minimize2, Maximize2, Trash2, Trophy, BookOpen, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  type?: 'normal' | 'question' | 'evaluation' | 'report'
  meta?: Record<string, unknown>
}

interface QuizResult {
  question: string
  answer: string
  score: number
  verdict: string
  feedback: string
  correctAnswer: string
}

interface QuizState {
  active: boolean
  topic: string
  questions: string[]
  currentIndex: number   // 0-based index of current question
  results: QuizResult[]
  loading: boolean
}

const SUGGESTIONS = [
  'Quiz me on React interviews',
  'Python quiz (20 questions)',
  'Help me write a cover letter',
  'Interview tips for software engineer',
]

const uid = () => Math.random().toString(36).slice(2)

function detectQuizRequest(text: string): { isQuiz: boolean; topic: string } {
  const lower = text.toLowerCase()
  const keywords = ['quiz', 'test me', 'practice questions', 'interview questions', 'mock interview', 'question me', 'give me a test']
  const isQuiz = keywords.some(k => lower.includes(k))
  if (!isQuiz) return { isQuiz: false, topic: '' }
  const topic = text
    .replace(/quiz me on|quiz on|quiz about|test me on|practice questions on|interview questions for|mock interview for|question me on|give me a test on/gi, '')
    .replace(/quiz|\(20 questions\)|\(20q\)/gi, '')
    .trim() || 'General Knowledge'
  return { isQuiz: true, topic }
}

function formatMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^### (.*)/gm, '<h4 style="font-weight:600;margin:8px 0 4px">$1</h4>')
    .replace(/^## (.*)/gm, '<h3 style="font-weight:700;margin:10px 0 4px">$1</h3>')
    .replace(/^- (.*)/gm, '<li style="margin-left:16px;list-style:disc">$1</li>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>')
}

export default function AIChatbot() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([{
    id: uid(), role: 'assistant', type: 'normal', timestamp: new Date(),
    content: "Hi! I'm **TalentHub AI**. I can help with career advice, resume writing, and interview prep.\n\nOr try a **quiz** — just say *\"Quiz me on React interviews\"* or *\"Python quiz\"*!",
  }])
  const [input, setInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [unread, setUnread] = useState(0)
  const [quiz, setQuiz] = useState<QuizState>({
    active: false, topic: '', questions: [], currentIndex: 0, results: [], loading: false,
  })
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && !minimized) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, minimized])

  useEffect(() => {
    if (open && !minimized) { setTimeout(() => inputRef.current?.focus(), 100); setUnread(0) }
  }, [open, minimized])

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    const full: Message = { ...msg, id: uid(), timestamp: new Date() }
    setMessages(prev => [...prev, full])
    return full
  }

  // ── Start quiz ───────────────────────────────────────────────────────────────
  const startQuiz = useCallback(async (topic: string) => {
    setQuiz(prev => ({ ...prev, active: true, topic, loading: true, questions: [], currentIndex: 0, results: [] }))

    addMessage({
      role: 'assistant', type: 'normal',
      content: `Starting your **20-question quiz on "${topic}"**! Generating questions with AI... ⏳`,
    })

    try {
      const res = await api.post('/chat/generate-quiz', { topic })
      const questions: string[] = res.data.data.questions

      setQuiz(prev => ({ ...prev, questions, currentIndex: 0, loading: false }))

      addMessage({
        role: 'assistant', type: 'question',
        content: questions[0],
        meta: { questionNumber: 1, total: questions.length },
      })
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || 'Failed to generate quiz. Please try again.'
      addMessage({ role: 'assistant', type: 'normal', content: msg })
      setQuiz(prev => ({ ...prev, active: false, loading: false }))
    }
  }, [])

  // ── Submit quiz answer ───────────────────────────────────────────────────────
  const submitAnswer = useCallback(async (answer: string) => {
    const { topic, questions, currentIndex, results } = quiz
    const question = questions[currentIndex]

    addMessage({ role: 'user', type: 'normal', content: answer })
    setQuiz(prev => ({ ...prev, loading: true }))

    try {
      const res = await api.post('/chat/evaluate-answer', {
        topic, question, answer, questionNumber: currentIndex + 1,
      })
      const evaluation = res.data.data
      const result: QuizResult = { question, answer, ...evaluation }
      const newResults = [...results, result]

      setQuiz(prev => ({ ...prev, results: newResults, loading: false }))

      // Show evaluation
      addMessage({
        role: 'assistant', type: 'evaluation',
        content: evaluation.feedback,
        meta: { verdict: evaluation.verdict, score: evaluation.score, correctAnswer: evaluation.correctAnswer },
      })

      const nextIndex = currentIndex + 1

      if (nextIndex < questions.length) {
        // Next question
        setQuiz(prev => ({ ...prev, currentIndex: nextIndex }))
        setTimeout(() => {
          addMessage({
            role: 'assistant', type: 'question',
            content: questions[nextIndex],
            meta: { questionNumber: nextIndex + 1, total: questions.length },
          })
        }, 300)
      } else {
        // All done — generate final report
        addMessage({ role: 'assistant', type: 'normal', content: 'Quiz complete! Generating your final report... 🏆' })
        try {
          const reportRes = await api.post('/chat/final-report', { topic, results: newResults })
          const report = reportRes.data.data
          addMessage({ role: 'assistant', type: 'report', content: '', meta: { report } })
        } catch {
          addMessage({ role: 'assistant', type: 'normal', content: 'Could not generate report. Please try again.' })
        }
        setQuiz(prev => ({ ...prev, active: false }))
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || 'Failed to evaluate answer.'
      addMessage({ role: 'assistant', type: 'normal', content: msg })
      setQuiz(prev => ({ ...prev, loading: false }))
    }
  }, [quiz])

  // ── General chat ─────────────────────────────────────────────────────────────
  const sendChat = useCallback(async (text: string) => {
    addMessage({ role: 'user', type: 'normal', content: text })
    setChatLoading(true)
    try {
      const history = [...messages, { role: 'user', content: text }]
        .slice(-12).map(m => ({ role: m.role, content: m.content }))
      const res = await api.post('/chat', { messages: history })
      addMessage({ role: 'assistant', type: 'normal', content: res.data.data.reply })
      if (!open || minimized) setUnread(c => c + 1)
    } catch (err: any) {
      addMessage({ role: 'assistant', type: 'normal', content: err?.response?.data?.error?.message || 'Something went wrong.' })
    } finally {
      setChatLoading(false)
    }
  }, [messages, open, minimized])

  // ── Handle submit ────────────────────────────────────────────────────────────
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || chatLoading || quiz.loading) return
    setInput('')

    if (quiz.active) {
      submitAnswer(text)
      return
    }

    const { isQuiz, topic } = detectQuizRequest(text)
    if (isQuiz) {
      startQuiz(topic)
    } else {
      sendChat(text)
    }
  }, [input, chatLoading, quiz, submitAnswer, startQuiz, sendChat])

  const clearChat = () => {
    setMessages([{ id: uid(), role: 'assistant', type: 'normal', content: "Chat cleared! How can I help you?", timestamp: new Date() }])
    setQuiz({ active: false, topic: '', questions: [], currentIndex: 0, results: [], loading: false })
  }

  const isLoading = chatLoading || quiz.loading
  const answeredCount = quiz.results.length
  const quizProgress = quiz.questions.length > 0 ? (answeredCount / quiz.questions.length) * 100 : 0
  const currentQNum = quiz.active ? quiz.currentIndex + 1 : 0
  const totalScore = quiz.results.reduce((s, r) => s + r.score, 0)

  const formatTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && !minimized && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[400px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden order-first"
            style={{ height: 'min(560px, calc(100vh - 120px))', maxHeight: 'calc(100vh - 120px)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  {quiz.active ? <BookOpen className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {quiz.active ? `Quiz: ${quiz.topic}` : 'TalentHub AI'}
                  </p>
                  <p className="text-xs text-white/70">
                    {quiz.active
                      ? `Q${currentQNum}/${quiz.questions.length} · Score: ${totalScore}/${answeredCount * 5}`
                      : <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />Online</span>
                    }
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={clearChat} className="p-1.5 hover:bg-white/20 rounded-lg" title="Clear"><Trash2 className="w-3.5 h-3.5 text-white/80" /></button>
                <button onClick={() => setMinimized(true)} className="p-1.5 hover:bg-white/20 rounded-lg" title="Minimize"><Minimize2 className="w-3.5 h-3.5 text-white/80" /></button>
                <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg" title="Close"><X className="w-4 h-4 text-white" /></button>
              </div>
            </div>

            {/* Quiz progress bar */}
            {quiz.active && (
              <div className="flex-shrink-0 bg-primary-50 px-4 py-2 border-b border-primary-100">
                <div className="flex justify-between text-xs text-primary-700 mb-1 font-medium">
                  <span>{answeredCount} answered</span>
                  <span>{quiz.questions.length - answeredCount} remaining</span>
                </div>
                <div className="w-full bg-primary-200 rounded-full h-2">
                  <motion.div className="bg-primary-600 h-2 rounded-full" animate={{ width: `${quizProgress}%` }} transition={{ duration: 0.4 }} />
                </div>
                {quiz.results.length > 0 && (
                  <div className="flex gap-0.5 mt-1.5 flex-wrap">
                    {quiz.results.map((r, i) => (
                      <div key={i} title={`Q${i + 1}: ${r.verdict}`}
                        className={`w-4 h-4 rounded-sm text-[9px] flex items-center justify-center font-bold text-white ${r.score === 5 ? 'bg-green-500' : r.score === 3 ? 'bg-yellow-500' : 'bg-red-400'}`}>
                        {r.score === 5 ? '✓' : r.score === 3 ? '~' : '✗'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${msg.role === 'assistant' ? 'bg-primary-100' : 'bg-gray-200'}`}>
                    {msg.role === 'assistant'
                      ? (msg.type === 'report' ? <Trophy className="w-3.5 h-3.5 text-yellow-600" /> : <Bot className="w-3.5 h-3.5 text-primary-600" />)
                      : <User className="w-3.5 h-3.5 text-gray-600" />
                    }
                  </div>

                  <div className={`max-w-[82%] flex flex-col gap-0.5 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {/* Question bubble */}
                    {msg.type === 'question' && (
                      <div className="bg-white border-2 border-primary-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm w-full">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                            Q{(msg.meta?.questionNumber as number)}/{msg.meta?.total as number}
                          </span>
                        </div>
                        <p className="text-sm text-gray-800 font-medium">{msg.content}</p>
                      </div>
                    )}

                    {/* Evaluation bubble */}
                    {msg.type === 'evaluation' && (
                      <div className={`rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border w-full ${
                        (msg.meta?.score as number) === 5 ? 'bg-green-50 border-green-200' :
                        (msg.meta?.score as number) === 3 ? 'bg-yellow-50 border-yellow-200' :
                        'bg-red-50 border-red-200'
                      }`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          {(msg.meta?.score as number) === 5
                            ? <CheckCircle className="w-4 h-4 text-green-600" />
                            : (msg.meta?.score as number) === 3
                            ? <AlertCircle className="w-4 h-4 text-yellow-600" />
                            : <XCircle className="w-4 h-4 text-red-500" />
                          }
                          <span className={`text-xs font-bold ${
                            (msg.meta?.score as number) === 5 ? 'text-green-700' :
                            (msg.meta?.score as number) === 3 ? 'text-yellow-700' : 'text-red-600'
                          }`}>
                            {msg.meta?.verdict as string} · +{msg.meta?.score as number} pts
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 mb-1">{msg.content}</p>
                        {msg.meta?.correctAnswer && (
                          <p className="text-xs text-gray-500 italic">✓ {msg.meta.correctAnswer as string}</p>
                        )}
                      </div>
                    )}

                    {/* Final report */}
                    {msg.type === 'report' && msg.meta?.report && (() => {
                      const r = msg.meta.report as Record<string, unknown>
                      const gradeColor = r.grade === 'A' ? 'text-green-700' : r.grade === 'B' ? 'text-blue-700' : r.grade === 'C' ? 'text-yellow-700' : 'text-red-600'
                      return (
                        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl rounded-tl-sm px-4 py-4 shadow-sm w-full">
                          <div className="flex items-center gap-2 mb-3">
                            <Trophy className="w-5 h-5 text-yellow-600" />
                            <span className="font-bold text-gray-900">Quiz Complete!</span>
                          </div>
                          <div className="flex items-center gap-4 mb-3 p-3 bg-white rounded-xl border border-yellow-100">
                            <div className="text-center">
                              <div className={`text-3xl font-black ${gradeColor}`}>{r.grade as string}</div>
                              <div className="text-xs text-gray-500">Grade</div>
                            </div>
                            <div className="flex-1">
                              <div className="text-lg font-bold text-gray-900">{r.percentage as number}%</div>
                              <div className="text-xs text-gray-500">{r.totalScore as number}/{r.maxScore as number} points</div>
                              <div className={`text-xs font-semibold mt-0.5 ${gradeColor}`}>{r.performance as string}</div>
                            </div>
                          </div>
                          <div className="space-y-2 text-xs">
                            <div>
                              <p className="font-semibold text-green-700 mb-1">✅ Strengths</p>
                              {(r.strengths as string[]).map((s, i) => <p key={i} className="text-gray-700 ml-2">• {s}</p>)}
                            </div>
                            <div>
                              <p className="font-semibold text-red-600 mb-1">📚 Areas to Improve</p>
                              {(r.areasToImprove as string[]).map((s, i) => <p key={i} className="text-gray-700 ml-2">• {s}</p>)}
                            </div>
                            <div>
                              <p className="font-semibold text-blue-700 mb-1">💡 Recommendations</p>
                              {(r.recommendations as string[]).map((s, i) => <p key={i} className="text-gray-700 ml-2">• {s}</p>)}
                            </div>
                            <p className="text-gray-600 italic mt-2 pt-2 border-t border-yellow-200">{r.summary as string}</p>
                          </div>
                        </div>
                      )
                    })()}

                    {/* Normal bubble */}
                    {(msg.type === 'normal' || !msg.type) && (
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary-600 text-white rounded-tr-sm'
                          : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'
                      }`}>
                        {msg.role === 'assistant'
                          ? <div dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
                          : msg.content
                        }
                      </div>
                    )}

                    <span className="text-[10px] text-gray-400 px-1">{formatTime(msg.timestamp)}</span>
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-primary-600" />
                  </div>
                  <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && !quiz.active && (
              <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-1.5 flex-shrink-0">
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => { setInput(''); const { isQuiz, topic } = detectQuizRequest(s); isQuiz ? startQuiz(topic) : sendChat(s) }}
                    className="text-xs px-2.5 py-1 bg-white border border-gray-200 rounded-full text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Quiz hint */}
            {quiz.active && !quiz.loading && (
              <div className="px-4 py-1.5 bg-primary-50 border-t border-primary-100 flex-shrink-0">
                <p className="text-xs text-primary-600 text-center">Type your answer · Q{currentQNum}/{quiz.questions.length}</p>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 px-3 py-3 border-t border-gray-100 bg-white flex-shrink-0">
              <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)}
                placeholder={quiz.active ? `Your answer for Q${currentQNum}...` : 'Ask me anything...'}
                disabled={isLoading}
                className="flex-1 text-sm px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 disabled:opacity-50 bg-gray-50" />
              <button type="submit" disabled={isLoading || !input.trim()}
                className="w-9 h-9 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                {isLoading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
              </button>
            </form>
          </motion.div>
        )}

        {/* Minimized bar */}
        {open && minimized && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="bg-primary-600 text-white rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-lg cursor-pointer hover:bg-primary-700 transition-colors order-first"
            onClick={() => setMinimized(false)}>
            {quiz.active ? <BookOpen className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            <span className="text-sm font-medium">{quiz.active ? `Quiz Q${currentQNum}/${quiz.questions.length}` : 'TalentHub AI'}</span>
            {unread > 0 && <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{unread}</span>}
            <Maximize2 className="w-3.5 h-3.5 opacity-70" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => { setOpen(v => !v); setMinimized(false) }}
        className="w-14 h-14 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg flex items-center justify-center transition-colors relative"
        aria-label="Open AI Chat">
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="w-6 h-6" /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                {quiz.active ? <BookOpen className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
              </motion.div>
          }
        </AnimatePresence>
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{unread}</span>
        )}
        {!open && quiz.active && (
          <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">Q{currentQNum}</span>
        )}
      </motion.button>
    </div>
  )
}
