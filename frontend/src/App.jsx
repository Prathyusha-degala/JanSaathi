
import { useEffect, useRef, useState } from 'react'
import './App.css'

const categories = [
  { id: 'road', icon: '🚧', name: 'Road damage', description: 'Potholes and damaged roads' },
  { id: 'garbage', icon: '🗑️', name: 'Garbage', description: 'Waste and overflowing bins' },
  { id: 'water', icon: '💧', name: 'Water leakage', description: 'Leaking pipes and water issues' },
  { id: 'streetlight', icon: '💡', name: 'Streetlights', description: 'Broken or non-working lights' },
  { id: 'other', icon: '📋', name: 'Other issue', description: 'Any other civic problem' },
]

const languages = [
  ['as-IN', 'অসমীয়া — Assamese'], ['bn-IN', 'বাংলা — Bengali'],
  ['brx-IN', 'बड़ो — Bodo'], ['doi-IN', 'डोगरी — Dogri'],
  ['gu-IN', 'ગુજરાતી — Gujarati'], ['hi-IN', 'हिन्दी — Hindi'],
  ['kn-IN', 'ಕನ್ನಡ — Kannada'], ['ks-IN', 'کٲشُر — Kashmiri'],
  ['kok-IN', 'कोंकણી — Konkani'], ['mai-IN', 'मैथिली — Maithili'],
  ['ml-IN', 'മലയാളം — Malayalam'], ['mni-IN', 'মেইতেই — Manipuri'],
  ['mr-IN', 'मराठी — Marathi'], ['ne-IN', 'नेपाली — Nepali'],
  ['or-IN', 'ଓଡ଼ିଆ — Odia'], ['pa-IN', 'ਪੰਜਾਬੀ — Punjabi'],
  ['sa-IN', 'संस्कृतम् — Sanskrit'], ['sat-IN', 'ᱥᱟᱱᱛᱟᱲᱤ — Santali'],
  ['sd-IN', 'سنڌي — Sindhi'], ['ta-IN', 'தமிழ் — Tamil'],
  ['te-IN', 'తెలుగు — Telugu'], ['ur-IN', 'اردو — Urdu'],
]

const STORAGE_KEY = 'jansaathi_complaints_v1'

function readComplaints() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function guessCategory(text) {
  const value = text.toLowerCase()
  if (/pothole|road|street|damaged road|రోడ్డు|గుంత/.test(value)) return 'Road damage'
  if (/garbage|waste|trash|rubbish|dustbin|చెత్త/.test(value)) return 'Garbage'
  if (/water|leak|pipe|పైనీరు|నీటి/.test(value)) return 'Water leakage'
  if (/light|streetlight|lamp|లైట్|వీధి దీపం/.test(value)) return 'Streetlights'
  return 'Other'
}

function makeComplaint(description, location, source, category) {
  return {
    reference: `JAN-${Date.now().toString().slice(-7)}`,
    category: category || guessCategory(description),
    description,
    location,
    source,
    date: new Date().toLocaleString(),
    status: 'Received',
  }
}

function App() {
  const [page, setPage] = useState('home')
  const [complaints, setComplaints] = useState(readComplaints)

  // Website form
  const [category, setCategory] = useState('road')
  const [language, setLanguage] = useState('en-IN')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [otherCategory, setOtherCategory] = useState('')
  const [message, setMessage] = useState('')
  const [listening, setListening] = useState(false)
  const [submitted, setSubmitted] = useState(null)

  // WhatsApp simulator
  const [chat, setChat] = useState([
    { from: 'bot', text: 'Namaste! Welcome to JanSaathi. Tell me about the civic problem in your area. You can type a message or use the voice button.' },
  ])
  const [chatInput, setChatInput] = useState('')
  const [pending, setPending] = useState(null)
  const [chatListening, setChatListening] = useState(false)
  const [chatVoiceMessage, setChatVoiceMessage] = useState('')

  const recognitionRef = useRef(null)
  const chatRecognitionRef = useRef(null)
  const chatInputRef = useRef(null)
  const chatAutoScrollRef = useRef(false)

  // While WhatsApp voice input is active, keep the newest recognised words
  // visible at the right-hand end of the single-line message field.
  useEffect(() => {
    const input = chatInputRef.current
    if (!input || (!chatListening && !chatAutoScrollRef.current)) return

    input.scrollLeft = input.scrollWidth
    const end = input.value.length
    try {
      input.setSelectionRange(end, end)
    } catch {
      // Some browsers may not support selection ranges for every input type.
    }
  }, [chatInput, chatListening])

  function saveComplaint(newComplaint) {
    const updated = [newComplaint, ...readComplaints()]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setComplaints(updated)
  }

  function startRecognition(target) {
    const activeRef = target === 'website' ? recognitionRef : chatRecognitionRef
    const isChat = target === 'whatsapp' 

    if (activeRef.current) return

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      const text = 'Live voice input is not supported in this browser. Please type your message or try Chrome.'
      if (isChat) setChatVoiceMessage(text)
      else setMessage(text)
      return
    }

    let recognition
    try {
      recognition = new SpeechRecognition()
    } catch {
      const text = 'Could not start voice input. Please check your browser microphone settings.'
      if (isChat) setChatVoiceMessage(text)
      else setMessage(text)
      return
    }

    activeRef.current = recognition
    if (isChat) chatAutoScrollRef.current = true
    recognition.lang = language
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    const baseText = isChat ? chatInput.trim() : description.trim()
    const finalResults = {}
    const interimResults = {}
    let interimTranscript = ''
    let lastDisplayedText = ''

    if (isChat) {
      setChatListening(true)
      setChatVoiceMessage('Starting microphone…')
    } else {
      setListening(true)
      setMessage('Starting microphone…')
    }

    recognition.onstart = () => {
      if (isChat) setChatVoiceMessage('Listening… your words will appear here as you speak.')
      else setMessage('Listening… your words will appear as you speak.')
    }

    recognition.onresult = (event) => {
      // Rebuild the visible transcript from the browser's current result list.
      // Interim text is a live preview and is replaced, never appended.
      const interimParts = []
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index]
        const phrase = result?.[0]?.transcript?.trim()
        if (!phrase) continue

        if (result.isFinal) {
          finalResults[index] = phrase
          delete interimResults[index]
        } else {
          interimResults[index] = phrase
          interimParts.push(phrase)
        }
      }
      interimTranscript = Object.keys(interimResults)
        .map((key) => Number(key))
        .sort((a, b) => a - b)
        .map((key) => interimResults[key])
        .join(' ')

      const finalTranscript = Object.keys(finalResults)
        .map((key) => Number(key))
        .sort((a, b) => a - b)
        .map((key) => finalResults[key])
        .join(' ')

      const spoken = [finalTranscript, interimTranscript]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()

      if (!spoken) return

      // Suppress accidental adjacent duplicate words often produced by
      // browser speech services, without changing the user's typed prefix.
      const cleanedSpoken = spoken.replace(/\b(\w+)(\s+\1\b)+/gi, '$1')
      const combined = [baseText, cleanedSpoken].filter(Boolean).join(' ').trim()
      if (combined === lastDisplayedText) return
      lastDisplayedText = combined

      if (isChat) {
        setChatInput(combined)
        setChatVoiceMessage(
          interimTranscript
            ? 'Hearing you… your message is updating as you speak.'
            : 'Voice captured. Review the message, then press Send.'
        )
      } else {
        setDescription(combined)
        setMessage(
          interimTranscript
            ? 'Listening… your words are appearing as you speak.'
            : 'Voice captured. Please review your words.'
        )
      }
    }

    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Microphone permission is blocked. Allow microphone access for this site in your browser settings.',
        'service-not-allowed': 'The browser speech service is unavailable. Check your browser permissions or try Chrome.',
        'audio-capture': 'No microphone was detected. Check that your microphone is connected and selected.',
        'no-speech': 'I could not hear speech. Check your microphone, tap once and speak.',
        network: 'Speech recognition could not connect. Check your internet connection and try again.',
        aborted: 'Voice input was stopped. Tap the microphone to try again.',
      }
      const text = messages[event.error] || `Voice input error (${event.error}). You can type instead or try again.`
      if (isChat) setChatVoiceMessage(text)
      else setMessage(text)
    }

    recognition.onend = () => {
      activeRef.current = null
      if (isChat) chatAutoScrollRef.current = false
      if (isChat) {
        setChatListening(false)
        setChatVoiceMessage((current) =>
          current === 'Starting microphone…' ||
          current === 'Listening… your words will appear here as you speak.'
            ? 'Microphone stopped. Tap the microphone to speak again.'
            : current
        )
      } else {
        setListening(false)
        setMessage((current) =>
          current === 'Starting microphone…' ||
          current === 'Listening… your words will appear as you speak.'
            ? 'Microphone stopped. Tap “Tap to speak” to try again.'
            : current
        )
      }
    }

    try {
      recognition.start()
    } catch {
      activeRef.current = null
      if (isChat) {
        setChatListening(false)
        setChatVoiceMessage('The microphone could not start. Wait a moment, check permissions, and try again.')
      } else {
        setListening(false)
        setMessage('The microphone could not start. Wait a moment, check permissions, and try again.')
      }
    }
  }

  function stopRecognition(target) {
    const ref = target === 'website' ? recognitionRef : chatRecognitionRef
    if (ref.current) {
      try {
        ref.current.stop()
      } catch {
        ref.current = null
        if (target === 'whatsapp') setChatListening(false)
        else setListening(false)
      }
    }
  }

  function selectCategory(itemId) {
    setCategory(itemId)
    // The form is already rendered below the category cards; scroll the
    // reporting details into view after the user chooses an issue type.
    document.getElementById('voice-panel')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  function submitWebsite(event) {
    event.preventDefault()
    if (!description.trim() || !location.trim()) {
      setMessage('Please enter both a description and location.')
      return
    }
    if (category === 'other' && !otherCategory.trim()) {
      setMessage('Please describe the other issue.')
      return
    }

    const selected = categories.find((item) => item.id === category)
    const newComplaint = makeComplaint(
      description.trim(),
      location.trim(),
      'Website',
      category === 'other' ? `Other: ${otherCategory.trim()}` : selected.name
    )
    saveComplaint(newComplaint)
    setSubmitted(newComplaint)
    setMessage('')
  }

  function sendChatMessage() {
    const text = chatInput.trim()
    if (!text) return

    setChat((old) => [...old, { from: 'user', text }])
    setChatInput('')

    if (pending) {
      setChat((old) => [...old, { from: 'bot', text: 'Please confirm or cancel the complaint I have already prepared.' }])
      return
    }

    const detected = guessCategory(text)
    const newPending = {
      description: text,
      location: '',
      category: detected,
    }
    setPending(newPending)
    setChat((old) => [...old, {
      from: 'bot',
      text: `I understood this as: ${detected}. Please enter the area or nearby landmark where this happened.`,
    }])
  }

  function sendChatLocation() {
    const text = chatInput.trim()
    if (!text || !pending) return

    const updated = { ...pending, location: text }
    setPending(updated)
    setChatInput('')
    setChat((old) => [
      ...old,
      { from: 'user', text },
      { from: 'bot', text: `Please review your complaint:\n\nIssue: ${updated.category}\nDescription: ${updated.description}\nLocation: ${updated.location}\n\nWould you like me to register this complaint in the JanSaathi demo dashboard?` },
    ])
  }

  function confirmChatComplaint() {
    if (!pending?.location) return
    const newComplaint = makeComplaint(
      pending.description,
      pending.location,
      'WhatsApp',
      pending.category
    )
    saveComplaint(newComplaint)
    setChat((old) => [...old, {
      from: 'bot',
      text: `Your complaint has been recorded in the JanSaathi demo dashboard!\n\nReference: ${newComplaint.reference}\nStatus: Received\n\nNote: This is a prototype record and has not been sent to a municipal authority.`,
    }])
    setPending(null)
  }

  function cancelChatComplaint() {
    setPending(null)
    setChat((old) => [...old, { from: 'bot', text: 'No problem. The complaint was not registered. You can start again whenever you are ready.' }])
  }

  function resetWebsite() {
    setSubmitted(null)
    setDescription('')
    setLocation('')
    setOtherCategory('')
    setCategory('road')
    setMessage('')
  }

  function navButton(name, label) {
    return (
      <button
        type="button"
        onClick={() => setPage(name)}
        style={{
          border: 0, background: page === name ? '#e9f5ed' : 'transparent',
          color: '#176c58', borderRadius: 8, padding: '10px 13px',
          fontWeight: 700, cursor: 'pointer',
        }}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setPage('home') }}>
          <span className="brand-icon">J</span>JanSaathi
        </a>
        <span className="nav-tag">Civic services, simply spoken.</span>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {navButton('home', 'Website')}
          {navButton('whatsapp', 'WhatsApp')}
          {navButton('dashboard', `Dashboard (${complaints.length})`)}
        </div>
      </header>

      {page === 'home' && (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">YOUR VOICE. YOUR CITY.</span>
              <h1>A better neighbourhood starts with <span>your voice.</span></h1>
              <p>Report potholes, garbage, water leakage and broken streetlights through a simple conversation. No complicated forms.</p>
              <a className="primary-link" href="#report">Report a civic issue →</a>
              <div className="trust-note">Designed to make civic reporting simpler for everyone.</div>
            </div>
            <div className="hero-art">
              <div className="sun"></div>
              <div className="city-label">A city that listens</div>
              <div className="city">
                <div className="building building-one"><i></i><i></i><i></i></div>
                <div className="building building-two"><i></i><i></i><i></i><i></i></div>
                <div className="building building-three"><i></i><i></i><i></i></div>
                <div className="tree">♣</div><div className="road"></div>
              </div>
              <div className="voice-bubble">Your voice matters ♥</div>
            </div>
          </section>

          <section className="report-section" id="report">
            <div className="section-heading">
              <span className="eyebrow">LET'S MAKE IT BETTER</span>
              <h2>What would you like to report?</h2>
              <p>Choose an issue, or simply tell JanSaathi what happened.</p>
            </div>

            {submitted ? (
              <div className="success-card">
                <div className="success-icon">✓</div>
                <h2>Your complaint has been recorded!</h2>
                <p>This is a prototype record. It has not been sent to a municipal authority.</p>
                <div className="reference-number">Demo reference: {submitted.reference}</div>
                <div className="complaint-summary">
                  <p><strong>Category:</strong> {submitted.category}</p>
                  <p><strong>Location:</strong> {submitted.location}</p>
                  <p><strong>Description:</strong> {submitted.description}</p>
                </div>
                <button className="submit-button" onClick={resetWebsite}>Report another issue</button>
                <button className="submit-button" onClick={() => setPage('dashboard')}>View dashboard</button>
              </div>
            ) : (
              <form className="report-card" onSubmit={submitWebsite}>
                <label className="field-label">1. Select the issue type</label>
                <div className="category-grid">
                  {categories.map((item) => (
                    <button type="button" key={item.id} className={`category-card ${category === item.id ? 'selected' : ''}`} onClick={() => selectCategory(item.id)}>
                      <span className="category-icon">{item.icon}</span>
                      <strong>{item.name}</strong><small>{item.description}</small>
                    </button>
                  ))}
                </div>

                {category === 'other' && (
                  <div className="other-category">
                    <label className="field-label">Describe the issue type</label>
                    <input value={otherCategory} onChange={(e) => setOtherCategory(e.target.value)} placeholder="For example: drainage, stray animals..." />
                  </div>
                )}

                <div className="voice-panel" id="voice-panel">
                  <span className="field-label">2. Tell us what happened</span>
                  <p>Speak naturally or type your complaint.</p>
                  <label className="field-label" htmlFor="language">Choose your language</label>
                  <select id="language" className="language-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="en-IN">English</option>
                    {languages.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                  </select>
                  <button type="button" className={`mic-button ${listening ? 'listening' : ''}`} onClick={() => listening ? stopRecognition('website') : startRecognition('website')}>
                    <span>{listening ? '■' : '🎙️'}</span>{listening ? 'Stop listening' : 'Tap to speak'}
                  </button>
                  <textarea rows="4" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="For example: There is a large pothole near the bus stop." />
                  <div className="location-label"><label className="field-label">3. Where is the issue?</label></div>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Enter area, street or nearby landmark" />
                  {message && <p className="status-message">{message}</p>}
                  <button className="submit-button" type="submit">Review and record complaint →</button>
                  <p className="privacy-note">Prototype mode: records are saved locally in this browser and are not submitted to a government portal.</p>
                </div>
              </form>
            )}
          </section>
        </main>
      )}

      {page === 'whatsapp' && (
        <main style={{ maxWidth: 760, margin: '45px auto', padding: '0 18px' }}>
          <div className="section-heading">
            <span className="eyebrow">JANSAATHI CHAT DEMO</span>
            <h2>Report through a WhatsApp-style conversation</h2>
            <p>This is a simulator, not a live WhatsApp connection.</p>
          </div>

          <div style={{ background: '#e8eee7', borderRadius: 18, padding: 15, boxShadow: '0 10px 30px #193c2510' }}>
            <div style={{ background: '#075e54', color: 'white', padding: 16, borderRadius: '12px 12px 0 0', fontWeight: 700 }}>
              🟢 JanSaathi Helpdesk
              <div style={{ fontSize: 11, fontWeight: 400, opacity: 0.85 }}>Prototype chat · Not connected to WhatsApp</div>
            </div>

            <div style={{ minHeight: 330, maxHeight: 470, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {chat.map((item, index) => (
                <div key={index} style={{
                  alignSelf: item.from === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%', whiteSpace: 'pre-wrap', padding: '11px 14px',
                  borderRadius: 12, background: item.from === 'user' ? '#d9fdd3' : '#fff',
                  color: '#263b32', fontSize: 14, lineHeight: 1.6,
                }}>
                  {item.text}
                </div>
              ))}
            </div>

            {pending && (
              <div style={{ display: 'flex', gap: 10, padding: 12, background: '#fff', flexWrap: 'wrap' }}>
                {pending.location ? (
                  <>
                    <button className="submit-button" style={{ flex: 1, margin: 0 }} onClick={confirmChatComplaint}>Yes, register complaint</button>
                    <button className="submit-button" style={{ flex: 1, margin: 0, background: '#8b5147' }} onClick={cancelChatComplaint}>No, cancel</button>
                  </>
                ) : (
                  <span style={{ fontSize: 12, color: '#64746b' }}>Please provide the location in the message box below.</span>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, padding: 12, background: '#f7f7f2', borderRadius: '0 0 12px 12px' }}>
              <input
                ref={chatInputRef}
                style={{ flex: 1, minWidth: 0, border: '1px solid #d6dfd6', borderRadius: 22, padding: '12px 15px' }}
                value={chatInput}
                onChange={(e) => { setChatInput(e.target.value); setChatVoiceMessage('') }}
                onKeyDown={(e) => { if (e.key === 'Enter') pending && !pending.location ? sendChatLocation() : sendChatMessage() }}
                placeholder={pending && !pending.location ? 'Enter the location...' : 'Type your civic issue...'}
              />
              <button type="button" title={chatListening ? 'Stop voice input' : 'Start voice input'} onClick={() => chatListening ? stopRecognition('whatsapp') : startRecognition('whatsapp')} style={{ border: 0, borderRadius: '50%', width: 44, minWidth: 44, background: chatListening ? '#b8e6b5' : '#d9fdd3', cursor: 'pointer' }}>{chatListening ? '■' : '🎙️'}</button>
              <button type="button" onClick={pending && !pending.location ? sendChatLocation : sendChatMessage} style={{ border: 0, borderRadius: 22, padding: '0 17px', color: 'white', background: '#128c7e', cursor: 'pointer' }}>Send</button>
            </div>
            {(chatListening || chatVoiceMessage) && <p role="status" style={{ textAlign: 'center', fontSize: 12, color: '#176c58', padding: '0 12px' }}>{chatVoiceMessage || 'Listening for your voice...'}</p>}
          </div>
          <p className="privacy-note">Messages in this simulator are handled locally. No WhatsApp message is sent or received.</p>
        </main>
      )}

      {page === 'dashboard' && (
        <main style={{ maxWidth: 1100, margin: '55px auto', padding: '0 20px' }}>
          <div className="section-heading">
            <span className="eyebrow">CIVIC REPORTING OVERVIEW</span>
            <h2>JanSaathi Complaint Dashboard</h2>
            <p>Website and WhatsApp simulator complaints appear together here.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14, marginBottom: 25 }}>
            {[
              ['Total complaints', complaints.length],
              ['Website reports', complaints.filter((c) => c.source === 'Website').length],
              ['WhatsApp reports', complaints.filter((c) => c.source === 'WhatsApp').length],
              ['Received', complaints.filter((c) => c.status === 'Received').length],
            ].map(([label, value]) => (
              <div key={label} style={{ background: '#eff6ed', border: '1px solid #e1eade', borderRadius: 12, padding: 20 }}>
                <div style={{ color: '#718178', fontSize: 12 }}>{label}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#176c58' }}>{value}</div>
              </div>
            ))}
          </div>

          {complaints.length === 0 ? (
            <div className="success-card">
              <h2>No complaints yet</h2>
              <p>Submit a test complaint through the website or WhatsApp simulator to see it here.</p>
              <button className="submit-button" onClick={() => setPage('whatsapp')}>Try WhatsApp simulator</button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto', background: 'white', border: '1px solid #e5ebe2', borderRadius: 14 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                <thead style={{ background: '#eff6ed', color: '#315a4a' }}>
                  <tr>{['Reference', 'Source', 'Category', 'Description', 'Location', 'Status'].map((heading) => <th key={heading} style={{ padding: 13 }}>{heading}</th>)}</tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c.reference} style={{ borderTop: '1px solid #edf0e9' }}>
                      {[c.reference, c.source, c.category, c.description, c.location, c.status].map((value, i) => (
                        <td key={i} style={{ padding: 13, minWidth: 110, maxWidth: 260, color: '#52665b' }}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="privacy-note">Prototype data is stored in this browser only. It is not yet shared across devices or users.</p>
        </main>
      )}

      <footer>
        <a className="brand footer-brand" href="#" onClick={(e) => { e.preventDefault(); setPage('home') }}>
          <span className="brand-icon">J</span>JanSaathi
        </a>
        <span>Your voice can help make your neighbourhood better.</span>
      </footer>
    </div>
  )
}

export default App
