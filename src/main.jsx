import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft, ArrowRight, Check, CircleHelp, Coins, Crown, Flame, Headphones, Menu,
  Radio, ShieldCheck, Sparkles, Spade, Users, X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import CasinoAtmosphere from './components/CasinoAtmosphere'
import CinematicBackground from './components/CinematicBackground'
import EraBar from './components/EraBar'
import FeedbackLedger from './components/FeedbackLedger'
import BouncerGate from './components/BouncerGate'
import HostileTakeover from './components/HostileTakeover'
import InterviewShowdown from './components/InterviewShowdown'
import LoginVideoBackground from './components/LoginVideoBackground'
import MascotStage from './components/MascotStage'
import RouletteTable from './components/RouletteTable'
import RoastMyForm from './components/RoastMyForm'
import RunawayButton from './components/RunawayButton'
import {
  BORED_QUIPS,
  ERA_LINES,
  MISSED_YOU_QUIPS,
  RUNAWAY_QUIPS,
  pickMascotLine,
} from './utils/mascot'
import './style.css'

const ROULETTE_TABLE = {
  id: 'auto-roulette', name: 'Auto-Roulette', kicker: 'LIVE EUROPEAN WHEEL', icon: '🎡', color: 'cobalt', maxSeats: 24,
  tagline: '37 pockets. Endless spin.', rule: 'European single-zero wheel with full felt & racetrack call bets. Outcomes settle atomically in SQL.',
}

const TABLES = [
  ROULETTE_TABLE,
  {
    id: 'lucky-coin', name: 'Lucky Coin', kicker: 'QUICK PLAY', icon: '🪙', color: 'mint', maxSeats: 6,
    tagline: 'Call it in the air.', rule: 'Heads or tails. Pick a side, place your stake. Win 1:1 or get your chips back on a tie.',
    choices: [{ id: 'heads', label: 'Heads' }, { id: 'tails', label: 'Tails' }],
  },
  {
    id: 'high-card', name: 'High Card', kicker: 'ONE CARD EACH', icon: '🂡', color: 'rose', maxSeats: 6,
    tagline: 'Trust your first instinct.', rule: 'You and the dealer draw a card from 1–13. Call higher or lower. A tie returns your stake.',
    choices: [{ id: 'higher', label: 'Higher' }, { id: 'lower', label: 'Lower' }],
  },
  {
    id: 'dice-duel', name: 'Dice Duel', kicker: 'TWO DICE', icon: '🎲', color: 'blue', maxSeats: 6,
    tagline: 'Two dice. One big call.', rule: 'Call over or under 7. A total of 7 is a push, and your stake comes right back.',
    choices: [{ id: 'under', label: 'Under 7' }, { id: 'over', label: 'Over 7' }],
  },
]

const fmt = (value) => new Intl.NumberFormat('en-IN').format(value ?? 0)
const shortId = (id = '') => id.replaceAll('-', '').slice(0, 5).toUpperCase()

function SetupScreen() {
  return <main className="setup-screen">
    <div className="setup-card">
      <div className="brand-mark"><Spade size={22} fill="currentColor" /></div>
      <p className="eyebrow">FEST CASINO NIGHT</p>
      <h1>One last thing<br /><em>before the doors open.</em></h1>
      <p className="muted">Connect a Supabase project to turn on live tables, shared chips, and a multiplayer leaderboard.</p>
      <div className="setup-steps">
        <div><span>01</span><p>Create a free Supabase project</p></div>
        <div><span>02</span><p>Run <code>supabase/schema.sql</code> in its SQL editor</p></div>
        <div><span>03</span><p>Copy <code>.env.example</code> to <code>.env</code> and add your project URL and anon key</p></div>
      </div>
      <div className="setup-foot"><ShieldCheck size={16} /> Your browser uses only the public anon key. Never add the service-role key here.</div>
    </div>
  </main>
}

function Toast({ message, onClose }) {
  if (!message) return null
  return <div className="toast" role="status"><span>{message}</span><button onClick={onClose} aria-label="Dismiss"><X size={16} /></button></div>
}

function App() {
  const [gatePassed, setGatePassed] = useState(() => {
    try { return window.sessionStorage.getItem('lucky_hours_bouncer_passed') === '1' } catch { return false }
  })
  const [takeoverPhase, setTakeoverPhase] = useState(null)
  const [player, setPlayer] = useState(null)
  const [name, setName] = useState('')
  const [checkingSession, setCheckingSession] = useState(true)
  const [signingUp, setSigningUp] = useState(false)
  const [error, setError] = useState('')
  const [profiles, setProfiles] = useState([])
  const [presence, setPresence] = useState([])
  const [rouletteRounds, setRouletteRounds] = useState([])
  const [rouletteSchemaMissing, setRouletteSchemaMissing] = useState(false)
  const [live, setLive] = useState(false)
  const [activeTable, setActiveTable] = useState(null)
  const [stake, setStake] = useState(100)
  const [choice, setChoice] = useState('heads')
  const [round, setRound] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const autoEnteredRef = useRef(false)

  // Hackathon Drops 1–5 state (Mascot, 3D Moods, Interview, Time Machine, Feedback Ledger)
  const [era, setEra] = useState('now')
  const [mood, setMood] = useState('HAPPY')
  const [animKey, setAnimKey] = useState(0)
  const [bubbleText, setBubbleText] = useState('Welcome to Lucky Hours! Pull up a velvet chair.')
  const [bubbleVisible, setBubbleVisible] = useState(true)
  const [showInterview, setShowInterview] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showRoastForm, setShowRoastForm] = useState(false)
  const [ceoUnlocked, setCeoUnlocked] = useState(() => {
    try {
      return window.localStorage.getItem('lucky_hours_ceo_unlocked') === '1'
    } catch {
      return false
    }
  })

  const lastSpeakAtRef = useRef(0)
  const bubbleTimerRef = useRef(null)
  const lastLineByActionRef = useRef({})
  const moodRef = useRef(mood)
  moodRef.current = mood
  const eraRef = useRef(era)
  eraRef.current = era
  const wasHiddenRef = useRef(false)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    const restore = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) setError('Could not restore your player session.')
      const user = data?.session?.user
      if (user) {
        const { data: profile } = await supabase.from('players').select('*').eq('id', user.id).maybeSingle()
        if (!cancelled && profile) setPlayer(profile)
      }
      if (!cancelled) setCheckingSession(false)
    }
    restore()
    return () => { cancelled = true }
  }, [])

  const signup = async (event) => {
    event.preventDefault()
    const cleanName = name.trim().replace(/\s+/g, ' ')
    if (cleanName.length < 2 || cleanName.length > 20) {
      setError('Pick a name between 2 and 20 characters.')
      return
    }
    setSigningUp(true)
    setError('')
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      let session = sessionData.session
      if (!session) {
        const { data, error: authError } = await supabase.auth.signInAnonymously()
        if (authError) throw authError
        session = data.session
      }
      const { data: registered, error: profileError } = await supabase.rpc('register_player', { p_display_name: cleanName })
      if (profileError) throw profileError
      const profile = Array.isArray(registered) ? registered[0] : registered
      setPlayer(profile)
      setName(profile.display_name)
    } catch (e) {
      setError(e.message || 'Could not join the casino. Check your Supabase setup and try again.')
    } finally {
      setSigningUp(false)
    }
  }

  const refreshLive = useCallback(async () => {
    if (!supabase || !player) return
    const [leaderResult, seatResult, roundsResult] = await Promise.all([
      supabase.from('players').select('id, display_name, balance').order('balance', { ascending: false }).order('created_at', { ascending: true }).limit(100),
      supabase.from('table_presence').select('player_id, table_id, updated_at').gte('updated_at', new Date(Date.now() - 90_000).toISOString()),
      supabase.from('roulette_rounds').select('id, display_name, winning_number, total_bet, total_payout, net_delta, created_at').order('created_at', { ascending: false }).limit(24),
    ])
    if (!leaderResult.error) setProfiles(leaderResult.data ?? [])
    if (!seatResult.error) setPresence(seatResult.data ?? [])
    if (!roundsResult.error) {
      setRouletteRounds(roundsResult.data ?? [])
      setRouletteSchemaMissing(false)
    } else if (roundsResult.error.code === '42P01' || roundsResult.error.message?.includes('roulette_rounds')) {
      setRouletteSchemaMissing(true)
    }
  }, [player])

  useEffect(() => {
    if (!player || !supabase) return
    refreshLive()
    const channel = supabase.channel('casino-night-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, refreshLive)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'table_presence' }, refreshLive)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'roulette_rounds' }, refreshLive)
      .subscribe((status) => setLive(status === 'SUBSCRIBED'))
    const refreshInterval = window.setInterval(refreshLive, 20_000)
    return () => {
      window.clearInterval(refreshInterval)
      supabase.removeChannel(channel)
      setLive(false)
    }
  }, [player?.id, refreshLive])

  useEffect(() => {
    if (!activeTable || !supabase) return
    const heartbeat = window.setInterval(() => supabase.rpc('heartbeat_game_table'), 25_000)
    return () => window.clearInterval(heartbeat)
  }, [activeTable?.id])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3_500)
    return () => window.clearTimeout(timer)
  }, [toast])

  // Drop 4: Time Machine era class on document.body
  useEffect(() => {
    document.body.classList.remove('era-1999', 'era-2010', 'era-2077')
    if (era !== 'now') document.body.classList.add(`era-${era}`)
    return () => {
      document.body.classList.remove('era-1999', 'era-2010', 'era-2077')
    }
  }, [era])

  const showBubble = useCallback((text, { force = false, nextMood = null } = {}) => {
    const now = Date.now()
    if (!force && now - lastSpeakAtRef.current < 2000) return false
    lastSpeakAtRef.current = now

    if (nextMood && nextMood !== moodRef.current) {
      setMood(nextMood)
      setAnimKey((k) => k + 1)
    }

    setBubbleText(text)
    setBubbleVisible(true)
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleVisible(false)
    }, 3000)
    return true
  }, [])

  // Drop 6 begins 30–60 seconds after this page loads. The site is restored after the rescue.
  useEffect(() => {
    if (!gatePassed) return undefined
    const delay = 30_000 + Math.random() * 30_000
    const start = window.setTimeout(() => setTakeoverPhase('breaking'), delay)
    return () => window.clearTimeout(start)
  }, [gatePassed])

  useEffect(() => {
    document.body.classList.remove('hostile-breaking', 'hostile-intrusion', 'hostile-rescuing')
    if (takeoverPhase) document.body.classList.add(`hostile-${takeoverPhase}`)
    if (takeoverPhase === 'breaking') {
      const timer = window.setTimeout(() => setTakeoverPhase('intrusion'), 5200)
      return () => window.clearTimeout(timer)
    }
    if (takeoverPhase === 'rescuing') {
      const timer = window.setTimeout(() => setTakeoverPhase(null), 1500)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [takeoverPhase])

  useEffect(() => () => document.body.classList.remove('hostile-breaking', 'hostile-intrusion', 'hostile-rescuing'), [])

  const speakTakeover = useCallback((text, nextMood) => {
    showBubble(text, { force: true, nextMood })
  }, [showBubble])

  const rescueTakeover = useCallback(() => {
    if (takeoverPhase !== 'intrusion') return
    setTakeoverPhase('rescuing')
    setMood('HAPPY')
    setAnimKey((key) => key + 1)
  }, [takeoverPhase])

  const triggerActionLine = useCallback(
    (action) => {
      const prev = lastLineByActionRef.current[action] || ''
      const line = pickMascotLine(action, moodRef.current, eraRef.current, prev)
      if (showBubble(line)) {
        lastLineByActionRef.current[action] = line
      }
    },
    [showBubble],
  )

  const handleEraChange = useCallback(
    (nextEra) => {
      setEra(nextEra)
      if (nextEra === 'now') {
        showBubble('Back to Monte Carlo present day. Velvet feels good!', {
          force: true,
          nextMood: 'HAPPY',
        })
        return
      }
      const pool = ERA_LINES[nextEra] || []
      const firstLine = pool[0] || `Time-warped to ${nextEra}!`
      showBubble(firstLine, { force: true, nextMood: 'HAPPY' })
    },
    [showBubble],
  )

  const handleRunawayChase = useCallback(
    (attempt, surrendered) => {
      if (surrendered) {
        showBubble('Fine. You win.', { force: true, nextMood: 'ANNOYED' })
      } else {
        const line = RUNAWAY_QUIPS[(attempt - 1) % RUNAWAY_QUIPS.length]
        showBubble(line, { force: true, nextMood: 'ANNOYED' })
      }
    },
    [showBubble],
  )

  // Drop 1 & Drop 2: 7 visitor actions, 15s idle BORED timer, and visibilitychange MISSED YOU
  useEffect(() => {
    let idleTimer = null

    const resetIdle = () => {
      if (idleTimer) window.clearTimeout(idleTimer)
      if (moodRef.current === 'BORED') {
        setMood('HAPPY')
        setAnimKey((k) => k + 1)
      }
      idleTimer = window.setTimeout(() => {
        const line = BORED_QUIPS[Math.floor(Math.random() * BORED_QUIPS.length)]
        showBubble(line, { force: true, nextMood: 'BORED' })
      }, 15_000)
    }

    const onClick = (e) => {
      resetIdle()
      const target = e.target?.closest?.('button, a')
      if (!target || target.closest('.mascot-dock')) return
      triggerActionLine('click')
    }

    const onScroll = () => {
      resetIdle()
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      if (nearBottom && document.documentElement.scrollHeight > window.innerHeight + 60) {
        triggerActionLine('scrollBottom')
      }
    }

    const onInput = (e) => {
      resetIdle()
      if (e.target?.matches?.('input, textarea')) {
        triggerActionLine('typing')
      }
    }

    const onMouseOver = (e) => {
      if (e.target?.closest?.('img, .card-art, .hero-visual, .roulette-wheel-wrap, .modal-art')) {
        triggerActionLine('hoverImage')
      }
    }

    const onCopy = () => {
      resetIdle()
      triggerActionLine('copy')
    }

    const onDblClick = () => {
      resetIdle()
      triggerActionLine('dblclick')
    }

    const onResize = () => {
      triggerActionLine('resize')
    }

    const onKeyDown = () => {
      resetIdle()
    }

    const onMouseMove = () => {
      resetIdle()
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHiddenRef.current = true
      } else if (document.visibilityState === 'visible' && wasHiddenRef.current) {
        wasHiddenRef.current = false
        const line = MISSED_YOU_QUIPS[Math.floor(Math.random() * MISSED_YOU_QUIPS.length)]
        showBubble(line, { force: true, nextMood: 'MISSED YOU' })
        resetIdle()
      }
    }

    resetIdle()
    document.addEventListener('click', onClick)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('input', onInput)
    document.addEventListener('mouseover', onMouseOver)
    document.addEventListener('copy', onCopy)
    document.addEventListener('dblclick', onDblClick)
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      if (idleTimer) window.clearTimeout(idleTimer)
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
      document.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('input', onInput)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('dblclick', onDblClick)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [showBubble, triggerActionLine])

  const leaderboard = useMemo(() => {
    const sorted = [...profiles].sort((a, b) => b.balance - a.balance)
    const own = sorted.findIndex((p) => p.id === player?.id)
    return { top: sorted.slice(0, 5), rank: own >= 0 ? own + 1 : null, count: sorted.length }
  }, [profiles, player?.id])

  const joinTable = useCallback(async (table, { silent = false } = {}) => {
    const { error: joinError } = await supabase.rpc('join_game_table', { p_table_id: table.id })
    if (joinError) {
      if (table.id === 'auto-roulette' && (joinError.message?.includes('Unknown table') || joinError.message?.includes('check'))) {
        setRouletteSchemaMissing(true)
        setActiveTable(table)
        setMobileMenu(false)
        return
      }
      if (!silent) setToast(joinError.message)
      return
    }
    setActiveTable(table)
    if (table.choices?.length) setChoice(table.choices[0].id)
    setRound(null)
    setMobileMenu(false)
  }, [])

  useEffect(() => {
    if (!player || !supabase || autoEnteredRef.current) return
    autoEnteredRef.current = true
    joinTable(ROULETTE_TABLE, { silent: true })
  }, [player, joinTable])

  const leaveTable = async () => {
    await supabase.rpc('leave_game_table')
    setActiveTable(null)
    setRound(null)
    refreshLive()
  }

  const playRound = async () => {
    if (!activeTable || playing) return
    setPlaying(true)
    setRound(null)
    try {
      const playStake = Math.min(Number(stake), 500, player.balance)
      const { data, error: playError } = await supabase.rpc('play_table_game', {
        p_table_id: activeTable.id,
        p_stake: playStake,
        p_choice: choice,
      })
      if (playError) throw playError
      setPlayer((current) => ({ ...current, balance: data.balance }))
      setRound(data)
      refreshLive()
    } catch (e) {
      setToast(e.message || 'That round could not be played.')
    } finally {
      setPlaying(false)
    }
  }

  const switchPlayer = async () => {
    if (activeTable) await supabase.rpc('leave_game_table')
    await supabase.auth.signOut()
    autoEnteredRef.current = false
    setPlayer(null)
    setActiveTable(null)
    setName('')
    setProfiles([])
    setPresence([])
    setRouletteRounds([])
  }

  const handleHireSuccess = useCallback(() => {
    setCeoUnlocked(true)
    try {
      window.localStorage.setItem('lucky_hours_ceo_unlocked', '1')
    } catch {
      // Ignore storage error
    }
    showBubble('Employee of the Month! Check out the golden CEO top hat!', {
      force: true,
      nextMood: 'HAPPY',
    })
  }, [showBubble])

  const pingMascot = useCallback(() => {
    const line =
      era !== 'now'
        ? (ERA_LINES[era] || [])[Math.floor(Math.random() * (ERA_LINES[era]?.length || 1))] ||
          'Time-traveling in style!'
        : `Barnaby here—${mood === 'BORED' ? 'finally some attention!' : 'may the odds favor your chips!'}`
    showBubble(line, { force: true, nextMood: 'HAPPY' })
  }, [era, mood, showBubble])

  const overlays = (
    <>
      <MascotStage
        mood={mood}
        era={era}
        bubbleText={bubbleText}
        bubbleVisible={bubbleVisible}
        animKey={animKey}
        ceoUnlocked={ceoUnlocked}
        onOpenInterview={() => setShowInterview(true)}
        onOpenFeedback={() => setShowFeedback(true)}
        onOpenRoastForm={() => setShowRoastForm(true)}
        onPingMascot={pingMascot}
      />
      {showInterview && (
        <InterviewShowdown
          era={era}
          ceoUnlocked={ceoUnlocked}
          onHireSuccess={handleHireSuccess}
          onClose={() => setShowInterview(false)}
        />
      )}
      {showFeedback && (
        <FeedbackLedger
          era={era}
          ceoUnlocked={ceoUnlocked}
          onClose={() => setShowFeedback(false)}
        />
      )}
      {showRoastForm && <RoastMyForm era={era} onClose={() => setShowRoastForm(false)} onMascotSpeak={speakTakeover} />}
      <HostileTakeover phase={takeoverPhase} era={era} onSpeak={speakTakeover} onRescue={rescueTakeover} />
      <Toast message={toast} onClose={() => setToast('')} />
    </>
  )

  const eraBar = (
    <EraBar
      era={era}
      onChangeEra={handleEraChange}
      onOpenInterview={() => setShowInterview(true)}
      onOpenFeedback={() => setShowFeedback(true)}
      onOpenRoastForm={() => setShowRoastForm(true)}
      ceoUnlocked={ceoUnlocked}
    />
  )

  if (!gatePassed) return <BouncerGate onPass={() => setGatePassed(true)} onSpeak={speakTakeover} />
  if (!isSupabaseConfigured) return <><CinematicBackground />{eraBar}<SetupScreen />{overlays}</>
  if (checkingSession) return <><CinematicBackground /><div className="loading-screen"><div className="brand-mark"><Spade size={22} fill="currentColor" /></div><p>Opening the doors…</p></div></>
  if (!player) return <>
    <LoginVideoBackground />
    <main className="welcome-screen">
      {eraBar}
      <div className="welcome-glow" />
      <CasinoAtmosphere variant="welcome" />
      <header className="welcome-brand"><div className="brand-mark"><Spade size={21} fill="currentColor" /></div><span>LUCKY HOURS</span><span className="brand-tag">FEST ’26</span></header>
      <section className="welcome-content">
        <div className="welcome-art"><span className="art-spark spark-a">✦</span><span className="art-spark spark-b">✧</span><div className="playing-card card-back">7</div><div className="playing-card card-front">A<span>♠</span></div><div className="art-chip">✦</div></div>
        <p className="eyebrow"><span className="eyebrow-line" /> THE FEST AFTER DARK</p>
        <h1>Good friends.<br /><em>Lucky hands.</em></h1>
        <p className="welcome-copy">Your seat at the table is waiting.<br />Grab some chips and join the night.</p>
        <form className="join-form" onSubmit={signup}>
          <label htmlFor="player-name">YOUR TABLE NAME</label>
          <div className="name-input-wrap">
            <input id="player-name" autoComplete="nickname" maxLength={20} minLength={2} placeholder="e.g. aceofspades" value={name} onChange={(e) => setName(e.target.value)} />
            <RunawayButton type="submit" disabled={signingUp} onChase={handleRunawayChase}>
              {signingUp ? 'Joining…' : <>Join the night <ArrowRight size={17} /></>}
            </RunawayButton>
          </div>
          {error && <p className="form-error">{error}</p>}
        </form>
        <div className="welcome-trust"><span><Coins size={15} /> 1,000 free chips to start</span><span><ShieldCheck size={15} /> Just for fun. Never cash.</span></div>
      </section>
      <footer className="welcome-footer"><span>GOOD VIBES. GREAT ODDS.</span><span>AN UNOFFICIAL FEST GAME</span></footer>
    </main>
    {overlays}
  </>

  const currentTable = activeTable
  const currentRank = leaderboard.rank || '—'

  if (currentTable?.id === 'auto-roulette') {
    return <>
      <CinematicBackground />
      {eraBar}
      <RouletteTable
        player={player}
        profiles={profiles}
        presence={presence}
        rouletteRounds={rouletteRounds}
        live={live}
        schemaMissing={rouletteSchemaMissing}
        supabase={supabase}
        onBalanceUpdate={(balance) => setPlayer((current) => ({ ...current, balance }))}
        onRefreshLive={refreshLive}
        onLeaveToLobby={leaveTable}
        onSwitchPlayer={switchPlayer}
        onNotify={(msg) => setToast(msg)}
      />
      {overlays}
    </>
  }

  return <div className="app-shell">
    <CinematicBackground />
    {eraBar}
    <header className="topbar">
      <a className="wordmark" href="#home" onClick={(e) => { e.preventDefault(); leaveTable() }}><div className="brand-mark"><Spade size={18} fill="currentColor" /></div><span>LUCKY HOURS</span><small>FEST ’26</small></a>
      <nav className={mobileMenu ? 'main-nav open' : 'main-nav'}>
        <a href="#tables" onClick={() => { setMobileMenu(false); if (activeTable) leaveTable() }}>The tables</a>
        <a href="#leaderboard" onClick={() => setMobileMenu(false)}>Leaderboard</a>
      </nav>
      <div className="top-actions">
        <div className="live-pill"><span className={live ? 'live-dot' : 'live-dot dim'} />{live ? 'LIVE' : 'CONNECTING'}</div>
        <div className="balance-pill"><span className="coin-icon">◉</span><span>{fmt(player.balance)}</span><small>CHIPS</small></div>
        <button className="avatar-button" title="Sign out" onClick={switchPlayer}>{player.display_name.slice(0, 1).toUpperCase()}<span className="avatar-online" /></button>
      </div>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMobileMenu((v) => !v)}>{mobileMenu ? <X /> : <Menu />}</button>
    </header>

    <main id="home">
      <section className="hero">
        <CasinoAtmosphere variant="hero" />
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="eyebrow-line" /> THE FEST AFTER DARK <span className="hero-star">✦</span> ALL GAMES, NO CASH</div>
          <h1>Take your seat.<br /><em>Make it a night.</em></h1>
          <p>Four tables are open. The chips are on us.<br />The bragging rights? Those are all yours.</p>
          <RunawayButton
            type="button"
            className="primary-link"
            onChase={handleRunawayChase}
            onClick={() => document.getElementById('tables')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Find your table <ArrowRight size={17} />
          </RunawayButton>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-outer" /><div className="orbit orbit-inner" />
          <div className="hero-disc"><span>♠</span><strong>LUCKY<br />HOURS</strong><small>PLAY NICE · PLAY FOR FUN</small></div>
          <div className="float-chip chip-one">✦</div><div className="float-chip chip-two">A♠</div><div className="float-chip chip-three">7</div>
          <div className="hero-note"><Sparkles size={14} /> GOOD THINGS HAPPEN AT THE TABLE</div>
        </div>
        <div className="hero-bottom"><span><Radio size={15} /> {profiles.length} PLAYERS ON THE LEADERBOARD</span><span>ALL CHIPS ARE FOR FUN — NO CASH VALUE</span></div>
      </section>

      <div className="main-grid">
        <section className="tables-section" id="tables">
          <div className="section-heading"><div><p className="eyebrow">PICK YOUR PLEASURE</p><h2>The tables <span className="heading-count">04</span></h2></div><div className="section-side-note"><span className="live-dot" /> TABLES OPEN NOW</div></div>
          <div className="table-grid">
            {TABLES.map((table, index) => {
              const occupied = presence.filter((p) => p.table_id === table.id).length
              return <article className={`game-card ${table.color}`} key={table.id}>
                <div className="card-art"><span className="card-index">0{index + 1} / 04</span><span className="game-emoji">{table.icon}</span><span className="card-deco">✦</span><span className="card-ribbon">{table.kicker}</span></div>
                <div className="game-card-body"><div className="game-title-row"><h3>{table.name}</h3><span className="seat-count"><Users size={13} /> {occupied}/{table.maxSeats}</span></div><p className="game-tagline">{table.tagline}</p><p className="game-rule">{table.rule}</p><button className="join-table" onClick={() => joinTable(table)}><span>Join table</span><ArrowRight size={16} /></button></div>
              </article>
            })}
          </div>
          <div className="play-note"><div className="note-icon"><CircleHelp size={17} /></div><p><strong>New around here?</strong> Everyone starts with 1,000 chips. Pick a table, choose your stake, and see what the night brings.</p></div>
        </section>

        <aside className="sidebar">
          <section className="leaderboard-panel" id="leaderboard">
            <div className="panel-top"><div><p className="eyebrow">THE NIGHT’S BIG WINNERS</p><h2>Leaderboard</h2></div><span className="live-label"><span className="live-dot" /> LIVE</span></div>
            <div className="your-standing"><div><span className="standing-label">YOUR STANDING</span><strong>#{currentRank}</strong></div><div className="standing-right"><span className="standing-label">YOUR CHIPS</span><strong><span className="coin-icon">◉</span> {fmt(player.balance)}</strong></div></div>
            <div className="leader-list">
              {leaderboard.top.map((item, i) => <div className={`leader-row ${item.id === player.id ? 'you' : ''}`} key={item.id}><span className={`leader-rank rank-${i + 1}`}>{i === 0 ? <Crown size={15} fill="currentColor" /> : String(i + 1).padStart(2, '0')}</span><span className="leader-avatar">{item.display_name.slice(0, 1).toUpperCase()}</span><div className="leader-person"><strong>{item.display_name}{item.id === player.id && <small>YOU</small>}</strong><span>PLAYER · {shortId(item.id)}</span></div><div className="leader-score"><strong>{fmt(item.balance)}</strong><small>CHIPS</small></div></div>)}
              {leaderboard.top.length === 0 && <div className="leader-empty"><Sparkles size={18} /> The first chips are on the table. You’ve got this.</div>}
            </div>
            <div className="panel-bottom"><span><Users size={15} /> {leaderboard.count} players</span><span>REFRESHES LIVE <span className="live-dot" /></span></div>
          </section>
          <section className="festival-card"><div className="festival-icon"><Flame size={19} /></div><div><span>TONIGHT’S SPECIAL</span><strong>Good luck looks<br />good on you.</strong><p>Bring your friends. Take the crown.</p></div><span className="festival-spark">✳</span></section>
          <div className="side-foot"><span><Headphones size={14} /> NEED A HAND?</span><span>Ask the fest crew</span></div>
        </aside>
      </div>
    </main>

    <footer className="site-footer"><div className="footer-brand"><Spade size={17} fill="currentColor" /> LUCKY HOURS</div><span>MADE FOR THE FEST. PLAYED FOR FUN.</span><span>NO CASH · JUST CHIPS <span className="footer-star">✦</span> ’26</span></footer>

    {currentTable && <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) leaveTable() }}>
      <section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="game-title">
        <header className="modal-header"><button className="back-button" onClick={leaveTable}><ArrowLeft size={16} /><span>LOBBY</span></button><span className="modal-live"><span className="live-dot" /> LIVE TABLE</span><button className="icon-button" aria-label="Leave table" onClick={leaveTable}><X size={18} /></button></header>
        <div className={`modal-art ${currentTable.color}`}><div className="modal-game-icon">{currentTable.icon}</div><span className="modal-game-kicker">{currentTable.kicker} · {presence.filter((p) => p.table_id === currentTable.id).length}/6 AT TABLE</span></div>
        <div className="game-content"><p className="eyebrow">YOU’RE AT THE TABLE</p><h2 id="game-title">{currentTable.name}</h2><p className="modal-rule">{currentTable.rule}</p>
          <div className="choice-label">MAKE YOUR CALL</div><div className="choice-row">{currentTable.choices.map((item) => <button key={item.id} className={`choice-button ${choice === item.id ? 'selected' : ''}`} onClick={() => { setChoice(item.id); setRound(null) }}>{item.label}{choice === item.id && <Check size={15} />}</button>)}</div>
          <div className="stake-head"><label htmlFor="stake-range">YOUR STAKE</label><span className="stake-value"><span className="coin-icon">◉</span> {fmt(stake)} <small>CHIPS</small></span></div>
          <input id="stake-range" className="stake-range" type="range" min="10" max={Math.max(10, Math.min(500, player.balance))} step="10" value={Math.min(stake, Math.max(10, Math.min(500, player.balance)))} onChange={(e) => setStake(Number(e.target.value))} />
          <div className="stake-bounds"><span>10</span><span>UP TO 500 CHIPS</span></div>
          {round && <div className={`round-result ${round.push ? 'push' : round.won ? 'win' : 'loss'}`}><span className="result-icon">{round.push ? '↺' : round.won ? '✦' : '↗'}</span><div><strong>{round.push ? 'Push — your chips are safe.' : round.won ? `You won ${fmt(round.stake)} chips!` : `Down ${fmt(round.stake)} chips this round.`}</strong><span>{round.result}</span></div><span className="result-balance">{fmt(round.balance)}<small>CHIPS</small></span></div>}
          <button className="play-button" onClick={playRound} disabled={playing || player.balance < 10}>{playing ? 'Dealing…' : <>{round ? 'Play another round' : `Play for ${fmt(Math.min(stake, 500, player.balance))} chips`} <ArrowRight size={17} /></>}</button>
          <p className="game-legal"><ShieldCheck size={13} /> Play chips only · Every game outcome is shared live</p>
        </div>
      </section>
    </div>}
    {overlays}
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
