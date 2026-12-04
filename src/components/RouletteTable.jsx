import React, { useCallback, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CircleHelp,
  Crown,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import CasinoAtmosphere from './CasinoAtmosphere'
import RouletteWheel from './RouletteWheel'
import {
  CHIP_DENOMS,
  RACETRACK_BOTTOM,
  RACETRACK_LEFT,
  RACETRACK_RIGHT,
  RACETRACK_SECTORS,
  RACETRACK_TOP,
  TABLE_ROWS,
  formatChipLabel,
  getChipStyleForAmount,
  getCoveredNumbers,
  getNeighbors,
  getNumberColor,
  playRouletteSound,
} from '../utils/roulette'

const fmt = (value) => new Intl.NumberFormat('en-IN').format(value ?? 0)
const MAX_TOTAL_BET = 5000

function BetChip({ amount }) {
  const style = getChipStyleForAmount(amount)
  return (
    <span
      className="felt-chip"
      style={{
        backgroundColor: style.bg,
        borderColor: style.ring,
        color: style.text,
      }}
    >
      {formatChipLabel(amount)}
    </span>
  )
}

export default function RouletteTable({
  player,
  profiles,
  presence,
  rouletteRounds,
  live,
  schemaMissing,
  supabase,
  onBalanceUpdate,
  onRefreshLive,
  onLeaveToLobby,
  onSwitchPlayer,
  onNotify,
}) {
  const [selectedChip, setSelectedChip] = useState(50)
  const [bets, setBets] = useState({})
  const [history, setHistory] = useState([])
  const [lastBets, setLastBets] = useState(null)
  const [neighbors, setNeighbors] = useState(2)
  const [hoveredKeys, setHoveredKeys] = useState(null)
  const [soundOn, setSoundOn] = useState(true)
  const [feltTheme, setFeltTheme] = useState('emerald')
  const [showRules, setShowRules] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  const [spinning, setSpinning] = useState(false)
  const [spinId, setSpinId] = useState(0)
  const [wheelNumber, setWheelNumber] = useState(
    () => rouletteRounds?.[0]?.winning_number ?? 17,
  )
  const [pendingResult, setPendingResult] = useState(null)
  const [settledResult, setSettledResult] = useState(null)

  const totalBet = useMemo(
    () => Object.values(bets).reduce((sum, amt) => sum + amt, 0),
    [bets],
  )

  const seatedCount = useMemo(
    () => presence.filter((p) => p.table_id === 'auto-roulette').length,
    [presence],
  )

  const highlightedNumbers = useMemo(() => {
    if (!hoveredKeys) return new Set()
    const set = new Set()
    for (const key of hoveredKeys) {
      if (typeof key === 'number') {
        set.add(key)
      } else {
        for (const n of getCoveredNumbers(key)) set.add(n)
      }
    }
    return set
  }, [hoveredKeys])

  const leaderboard = useMemo(() => {
    const sorted = [...profiles].sort((a, b) => b.balance - a.balance)
    const own = sorted.findIndex((p) => p.id === player?.id)
    return { top: sorted.slice(0, 8), rank: own >= 0 ? own + 1 : null }
  }, [profiles, player?.id])

  const recentWinners = useMemo(() => {
    const winningRounds = (rouletteRounds || []).filter((r) => r.total_payout > 0)
    if (winningRounds.length > 0) return winningRounds.slice(0, 8)
    return leaderboard.top.slice(0, 6).map((p, i) => ({
      id: `leader-${p.id}-${i}`,
      display_name: p.display_name,
      total_payout: p.balance,
      isBalanceFallback: true,
    }))
  }, [rouletteRounds, leaderboard.top])

  const placeBetKeys = useCallback(
    (keys) => {
      if (spinning) return
      const addEach = selectedChip
      const addedTotal = addEach * keys.length
      if (totalBet + addedTotal > player.balance) {
        onNotify('Not enough chips in your balance for that bet.')
        return
      }
      if (totalBet + addedTotal > MAX_TOTAL_BET) {
        onNotify(`Maximum total bet per spin is ${fmt(MAX_TOTAL_BET)} chips.`)
        return
      }

      setHistory((prev) => [...prev, bets])
      setBets((prev) => {
        const next = { ...prev }
        for (const key of keys) {
          next[key] = (next[key] || 0) + addEach
        }
        return next
      })
      setSettledResult(null)
      playRouletteSound('chip', soundOn)
    },
    [spinning, selectedChip, totalBet, player.balance, bets, soundOn, onNotify],
  )

  const handleUndo = () => {
    if (spinning || history.length === 0) return
    const previous = history[history.length - 1]
    setBets(previous)
    setHistory((prev) => prev.slice(0, -1))
    playRouletteSound('chip', soundOn)
  }

  const handleClear = () => {
    if (spinning || totalBet === 0) return
    setHistory((prev) => [...prev, bets])
    setBets({})
    setSettledResult(null)
  }

  const handleDouble = () => {
    if (spinning || totalBet === 0) return
    if (totalBet * 2 > player.balance) {
      onNotify('Not enough chips to double your bet.')
      return
    }
    if (totalBet * 2 > MAX_TOTAL_BET) {
      onNotify(`Doubling exceeds the ${fmt(MAX_TOTAL_BET)} chip table cap.`)
      return
    }
    setHistory((prev) => [...prev, bets])
    setBets((prev) => {
      const next = {}
      for (const [k, v] of Object.entries(prev)) next[k] = v * 2
      return next
    })
    playRouletteSound('chip', soundOn)
  }

  const handleRebet = () => {
    if (spinning || !lastBets) return
    const rebetTotal = Object.values(lastBets).reduce((s, v) => s + v, 0)
    if (rebetTotal === 0) return
    if (rebetTotal > player.balance) {
      onNotify('Not enough chips to repeat your last bet.')
      return
    }
    setHistory((prev) => [...prev, bets])
    setBets({ ...lastBets })
    setSettledResult(null)
    playRouletteSound('chip', soundOn)
  }

  const handleSpin = async () => {
    if (spinning) return
    if (totalBet < 10) {
      onNotify('Place at least 10 chips on the felt before spinning.')
      return
    }
    if (totalBet > player.balance) {
      onNotify('Your total bet exceeds your current chip balance.')
      return
    }
    if (schemaMissing) {
      onNotify('Run the updated supabase/schema.sql in Supabase SQL Editor first.')
      return
    }

    setSpinning(true)
    setSettledResult(null)
    setLastBets({ ...bets })

    try {
      const { data, error } = await supabase.rpc('play_roulette', { p_bets: bets })
      if (error) throw error

      playRouletteSound('spin', soundOn)
      setWheelNumber(data.winning_number)
      setPendingResult(data)
      setSpinId((id) => id + 1)
    } catch (e) {
      setSpinning(false)
      onNotify(e.message || 'Could not place spin. Check your Supabase connection.')
    }
  }

  const handleBallDrop = useCallback(() => {
    playRouletteSound('drop', soundOn)
  }, [soundOn])

  const handleSpinComplete = useCallback(() => {
    setSpinning(false)
    if (pendingResult) {
      onBalanceUpdate(pendingResult.balance)
      setSettledResult(pendingResult)
      if (pendingResult.total_payout > 0) {
        playRouletteSound('win', soundOn)
      }
      setPendingResult(null)
      onRefreshLive()
    }
  }, [pendingResult, onBalanceUpdate, soundOn, onRefreshLive])

  const renderNumberCell = (num) => {
    const color = getNumberColor(num)
    const key = `straight:${num}`
    const amt = bets[key]
    const isHighlighted = highlightedNumbers.has(num)
    const isWinner = !spinning && settledResult?.winning_number === num

    return (
      <button
        key={num}
        type="button"
        className={`felt-cell felt-num ${color} ${isHighlighted ? 'is-hover' : ''} ${isWinner ? 'is-winner' : ''}`}
        onMouseEnter={() => setHoveredKeys([num])}
        onMouseLeave={() => setHoveredKeys(null)}
        onClick={() => placeBetKeys([key])}
      >
        <span>{num}</span>
        {amt ? <BetChip amount={amt} /> : null}
      </button>
    )
  }

  const renderOutsideCell = (key, label, extraClass = '') => {
    const amt = bets[key]
    return (
      <button
        key={key}
        type="button"
        className={`felt-cell felt-outside ${extraClass}`}
        onMouseEnter={() => setHoveredKeys([key])}
        onMouseLeave={() => setHoveredKeys(null)}
        onClick={() => placeBetKeys([key])}
      >
        <span>{label}</span>
        {amt ? <BetChip amount={amt} /> : null}
      </button>
    )
  }

  const renderRacetrackCell = (num) => {
    const color = getNumberColor(num)
    const isHighlighted = highlightedNumbers.has(num)
    const hasBet = Boolean(bets[`straight:${num}`])
    return (
      <button
        key={`rt-${num}`}
        type="button"
        className={`rt-num ${color} ${isHighlighted ? 'is-hover' : ''} ${hasBet ? 'has-bet' : ''}`}
        onMouseEnter={() => setHoveredKeys(getNeighbors(num, neighbors))}
        onMouseLeave={() => setHoveredKeys(null)}
        onClick={() =>
          placeBetKeys(getNeighbors(num, neighbors).map((n) => `straight:${n}`))
        }
        title={`Bet ${num} + ${neighbors} wheel neighbors`}
      >
        {num}
      </button>
    )
  }

  const recentStrip = (rouletteRounds || []).slice(0, 18)

  return (
    <div className={`roulette-viewport theme-${feltTheme}`}>
      <CasinoAtmosphere
        variant="table"
        burst={!spinning && Boolean(settledResult?.total_payout > 0)}
      />
      {/* Top Casino Header */}
      <header className="rt-topbar">
        <div className="rt-brand-left">
          <button
            type="button"
            className="rt-icon-btn"
            onClick={onLeaveToLobby}
            title="Back to Lobby"
            aria-label="Back to Lobby"
          >
            <X size={18} />
          </button>
          <div className="rt-table-meta">
            <strong>Auto-Roulette</strong>
            <span>10 – 5,000 CHIPS</span>
          </div>
          <span className="rt-live-badge" title="Realtime connection status">
            <span className={live ? 'live-dot' : 'live-dot dim'} />
            {live ? 'LIVE' : 'SYNCING'}
          </span>
        </div>

        {/* Recent Winning Numbers Strip */}
        <div className="rt-history-strip" aria-label="Recent winning numbers">
          {recentStrip.length > 0 ? (
            recentStrip.map((round, idx) => {
              const c = getNumberColor(round.winning_number)
              return (
                <span
                  key={round.id ?? idx}
                  className={`rt-history-pill ${c} ${idx === 0 ? 'latest' : ''}`}
                >
                  {round.winning_number}
                </span>
              )
            })
          ) : (
            <span className="rt-history-empty">
              NO SPINS YET — PLACE YOUR CHIPS TO START
            </span>
          )}
        </div>

        <div className="rt-top-controls">
          <button
            type="button"
            className="rt-theme-pill"
            onClick={() => setFeltTheme((t) => (t === 'emerald' ? 'cobalt' : 'emerald'))}
            title="Switch table felt theme"
          >
            <Sparkles size={13} />
            <span>{feltTheme === 'emerald' ? 'EMERALD' : 'ROYAL'}</span>
          </button>
          <span className="rt-seats-pill" title="Players seated at Auto-Roulette">
            <Users size={13} />
            {Math.max(seatedCount, 1)}
          </span>
          <button
            type="button"
            className="rt-icon-btn"
            onClick={() => setSoundOn((v) => !v)}
            title={soundOn ? 'Mute table audio' : 'Unmute table audio'}
            aria-label="Toggle sound"
          >
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className="rt-icon-btn"
            onClick={() => setShowLeaderboard(true)}
            title="Live Leaderboard"
            aria-label="Leaderboard"
          >
            <Crown size={16} />
          </button>
          <button
            type="button"
            className="rt-icon-btn"
            onClick={() => setShowRules(true)}
            title="Roulette Rules & Payouts"
            aria-label="Roulette Rules"
          >
            <CircleHelp size={16} />
          </button>
          <button
            type="button"
            className="avatar-button"
            onClick={onSwitchPlayer}
            title={`Signed in as ${player.display_name} — Click to sign out`}
          >
            {player.display_name.slice(0, 1).toUpperCase()}
            <span className="avatar-online" />
          </button>
        </div>
      </header>

      {/* Main Felt Stage */}
      <main className="rt-stage">
        <div className={`rt-felt-surface felt-${feltTheme}`}>
          {/* Decorative Brass & Leather Rail Trim */}
          <div className="rt-rail-brass-top" aria-hidden="true" />
          <div className="rt-felt-crystals" aria-hidden="true">
            <span>◆</span><span>✦</span><span>◆</span><span>✧</span><span>◆</span>
          </div>

          {schemaMissing && (
            <div className="rt-schema-banner" role="alert">
              <AlertTriangle size={16} />
              <span>
                Run the updated <code>supabase/schema.sql</code> in your Supabase SQL Editor to enable live Auto-Roulette spins, or open <strong>Lobby</strong> for Lucky Coin, High Card &amp; Dice Duel.
              </span>
              <button type="button" onClick={onLeaveToLobby}>
                Open Lobby
              </button>
            </div>
          )}

          <div className="rt-table-grid">
            {/* Left Side: Moving Roulette Wheel + Chip Stacks + Live Winner Feed */}
            <section className="rt-wheel-column">
              <div className="rt-wheel-stage">
                <RouletteWheel
                  spinning={spinning}
                  winningNumber={wheelNumber}
                  spinId={spinId}
                  onBallDrop={handleBallDrop}
                  onSpinComplete={handleSpinComplete}
                />

                {/* Decorative Chip Stacks beside wheel like reference screenshot */}
                <div className="rt-chip-stacks" aria-hidden="true">
                  <div className="chip-tower tower-purple" />
                  <div className="chip-tower tower-dark" />
                  <div className="chip-tower tower-ivory" />
                  <div className="chip-tower tower-gold" />
                </div>
              </div>

              {/* Bottom-left Live Winners / Seated Players Feed */}
              <aside className="rt-winners-feed" aria-label="Live winners feed">
                <div className="rt-feed-header">
                  <span>
                    <Users size={12} /> {Math.max(seatedCount, 1)} AT TABLE
                  </span>
                  <strong>LIVE WINNERS</strong>
                </div>
                <ul className="rt-feed-list">
                  {recentWinners.map((item, idx) => (
                    <li key={item.id ?? idx}>
                      <span className="feed-amount">
                        {item.isBalanceFallback ? '' : '+'}
                        {fmt(item.total_payout)}
                      </span>
                      <span className="feed-name">{item.display_name}</span>
                    </li>
                  ))}
                  {recentWinners.length === 0 && (
                    <li className="feed-empty">Waiting for the first spin…</li>
                  )}
                </ul>
              </aside>
            </section>

            {/* Center/Right: Racetrack + Perspective Royal Blue Betting Felt */}
            <section className="rt-betting-column">
              {/* Neighbor selector + French Racetrack */}
              <div className="rt-racetrack-block">
                <div className="rt-neighbors-bar">
                  <span>NEIGHBORS</span>
                  <div className="rt-neighbors-controls">
                    <button
                      type="button"
                      onClick={() => setNeighbors((n) => Math.max(0, n - 1))}
                      aria-label="Decrease neighbors"
                    >
                      <Minus size={12} />
                    </button>
                    <strong>{neighbors}</strong>
                    <button
                      type="button"
                      onClick={() => setNeighbors((n) => Math.min(3, n + 1))}
                      aria-label="Increase neighbors"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                <div className="rt-oval-track" aria-label="Roulette racetrack call bets">
                  <div className="rt-oval-row rt-oval-top">
                    {RACETRACK_TOP.map(renderRacetrackCell)}
                  </div>
                  <div className="rt-oval-middle">
                    <div className="rt-oval-side">
                      {RACETRACK_LEFT.map(renderRacetrackCell)}
                    </div>
                    <div className="rt-sectors">
                      {RACETRACK_SECTORS.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          className="rt-sector-btn"
                          onMouseEnter={() => setHoveredKeys(sec.numbers)}
                          onMouseLeave={() => setHoveredKeys(null)}
                          onClick={() =>
                            placeBetKeys(sec.numbers.map((n) => `straight:${n}`))
                          }
                        >
                          {sec.label}
                        </button>
                      ))}
                    </div>
                    <div className="rt-oval-side">
                      {RACETRACK_RIGHT.map(renderRacetrackCell)}
                    </div>
                  </div>
                  <div className="rt-oval-row rt-oval-bottom">
                    {RACETRACK_BOTTOM.map(renderRacetrackCell)}
                  </div>
                </div>
              </div>

              {/* Main Royal-Blue Betting Felt */}
              <div className="rt-felt-board-wrap">
                <div className="rt-felt-board">
                  {/* Zero Wedge */}
                  <button
                    type="button"
                    className={`felt-cell felt-zero green ${highlightedNumbers.has(0) ? 'is-hover' : ''} ${!spinning && settledResult?.winning_number === 0 ? 'is-winner' : ''}`}
                    onMouseEnter={() => setHoveredKeys([0])}
                    onMouseLeave={() => setHoveredKeys(null)}
                    onClick={() => placeBetKeys(['straight:0'])}
                  >
                    <span>0</span>
                    {bets['straight:0'] ? <BetChip amount={bets['straight:0']} /> : null}
                  </button>

                  {/* 1-36 Number Grid */}
                  <div className="felt-numbers-grid">
                    {TABLE_ROWS.map((row) => row.map(renderNumberCell))}
                  </div>

                  {/* 2 to 1 Column Bets */}
                  <div className="felt-columns-col">
                    {renderOutsideCell('col:3', '2 to 1', 'felt-col')}
                    {renderOutsideCell('col:2', '2 to 1', 'felt-col')}
                    {renderOutsideCell('col:1', '2 to 1', 'felt-col')}
                  </div>

                  {/* Dozens Row */}
                  <div className="felt-dozens-row">
                    {renderOutsideCell('dozen:1', '1st 12')}
                    {renderOutsideCell('dozen:2', '2nd 12')}
                    {renderOutsideCell('dozen:3', '3rd 12')}
                  </div>

                  {/* Even-Money Outside Bets Row */}
                  <div className="felt-even-row">
                    {renderOutsideCell('low', '1–18')}
                    {renderOutsideCell('even', 'EVEN')}
                    <button
                      type="button"
                      className="felt-cell felt-outside felt-diamond-btn"
                      onMouseEnter={() => setHoveredKeys(['red'])}
                      onMouseLeave={() => setHoveredKeys(null)}
                      onClick={() => placeBetKeys(['red'])}
                      aria-label="Bet on Red"
                    >
                      <span className="diamond red-diamond" />
                      {bets.red ? <BetChip amount={bets.red} /> : null}
                    </button>
                    <button
                      type="button"
                      className="felt-cell felt-outside felt-diamond-btn"
                      onMouseEnter={() => setHoveredKeys(['black'])}
                      onMouseLeave={() => setHoveredKeys(null)}
                      onClick={() => placeBetKeys(['black'])}
                      aria-label="Bet on Black"
                    >
                      <span className="diamond black-diamond" />
                      {bets.black ? <BetChip amount={bets.black} /> : null}
                    </button>
                    {renderOutsideCell('odd', 'ODD')}
                    {renderOutsideCell('high', '19–36')}
                  </div>
                </div>
              </div>

              {/* Center-Bottom Status Ring & Result Callout */}
              <div className="rt-status-call">
                <div className={`rt-status-ring ${spinning ? 'is-spinning' : ''} ${settledResult ? (settledResult.total_payout > 0 ? 'is-win' : 'is-loss') : ''}`}>
                  <div className="rt-status-inner">
                    {spinning ? (
                      <span className="ring-spin-dots">✦</span>
                    ) : settledResult ? (
                      <strong className={`ring-num ${settledResult.color}`}>
                        {settledResult.winning_number}
                      </strong>
                    ) : (
                      <span className="ring-ready">●</span>
                    )}
                  </div>
                </div>
                <div className="rt-status-label">
                  {spinning ? (
                    'NO MORE BETS · BALL IN PLAY'
                  ) : settledResult ? (
                    settledResult.total_payout > 0 ? (
                      <>
                        <span className="status-win">
                          {settledResult.winning_number} {settledResult.color.toUpperCase()} — WON {fmt(settledResult.total_payout)} CHIPS!
                        </span>
                      </>
                    ) : (
                      <span>
                        {settledResult.winning_number} {settledResult.color.toUpperCase()} — PLACE BETS FOR NEXT SPIN
                      </span>
                    )
                  ) : totalBet > 0 ? (
                    `READY · ${fmt(totalBet)} CHIPS ON TABLE`
                  ) : (
                    'PLACE YOUR BETS'
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Padded Wooden/Leather Armrest Rail */}
        <div className="rt-armrest-rail" aria-hidden="true">
          <div className="rt-rail-plate" />
          <div className="rt-rail-plate" />
        </div>
      </main>

      {/* Bottom Casino Control Dock */}
      <footer className="rt-bottom-dock">
        <div className="rt-dock-stats">
          <div className="rt-stat-box">
            <span>BALANCE</span>
            <strong>{fmt(player.balance)} <small>CHIPS</small></strong>
          </div>
          <div className="rt-stat-box">
            <span>TOTAL BET</span>
            <strong>{fmt(totalBet)} <small>CHIPS</small></strong>
          </div>
        </div>

        <div className="rt-dock-controls">
          <button
            type="button"
            className="rt-action-btn"
            onClick={handleUndo}
            disabled={spinning || history.length === 0}
            title="Undo last chip"
          >
            <RotateCcw size={15} />
            <span>UNDO</span>
          </button>
          <button
            type="button"
            className="rt-action-btn"
            onClick={handleClear}
            disabled={spinning || totalBet === 0}
            title="Clear all bets"
          >
            <Trash2 size={15} />
            <span>CLEAR</span>
          </button>

          <div className="rt-chip-rack" role="radiogroup" aria-label="Select chip value">
            {CHIP_DENOMS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`rt-chip-btn ${selectedChip === chip.value ? 'selected' : ''}`}
                style={{
                  '--chip-bg': chip.bg,
                  '--chip-ring': chip.ring,
                  '--chip-text': chip.text,
                }}
                onClick={() => {
                  setSelectedChip(chip.value)
                  playRouletteSound('chip', soundOn)
                }}
                aria-pressed={selectedChip === chip.value}
              >
                <span>{chip.value}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="rt-action-btn"
            onClick={handleDouble}
            disabled={spinning || totalBet === 0}
            title="Double current bet"
          >
            <strong>×2</strong>
            <span>DOUBLE</span>
          </button>

          <button
            type="button"
            className="rt-action-btn"
            onClick={handleRebet}
            disabled={spinning || !lastBets}
            title="Repeat previous spin bet"
          >
            <Check size={15} />
            <span>REBET</span>
          </button>

          <button
            type="button"
            className="rt-spin-btn"
            onClick={handleSpin}
            disabled={spinning || totalBet < 10 || totalBet > player.balance}
          >
            {spinning ? 'SPINNING…' : <>SPIN <ArrowRight size={16} /></>}
          </button>
        </div>

        <div className="rt-dock-right">
          <button type="button" className="rt-lobby-btn" onClick={onLeaveToLobby}>
            <LayoutGrid size={15} />
            <span>LOBBY</span>
          </button>
        </div>
      </footer>

      {/* Rules Modal */}
      {showRules && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) setShowRules(false) }}
        >
          <section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="rt-rules-title">
            <header className="modal-header">
              <span className="modal-live"><span className="live-dot" /> EUROPEAN AUTO-ROULETTE</span>
              <button type="button" className="icon-button" onClick={() => setShowRules(false)} aria-label="Close">
                <X size={18} />
              </button>
            </header>
            <div className="game-content">
              <p className="eyebrow">HOW TO PLAY</p>
              <h2 id="rt-rules-title">Table Rules &amp; Payouts</h2>
              <p className="modal-rule">
                Select a chip denomination, tap numbers or outside boxes on the blue felt (or use the French Racetrack for call &amp; neighbor bets), then hit <strong>SPIN</strong>. Winning numbers are drawn and settled atomically in Postgres.
              </p>
              <div className="rt-payout-table">
                <div><span>Straight Up (Single Number / 0)</span><strong>35 : 1</strong></div>
                <div><span>Dozen (1st 12 / 2nd 12 / 3rd 12)</span><strong>2 : 1</strong></div>
                <div><span>Column (2 to 1)</span><strong>2 : 1</strong></div>
                <div><span>Red / Black · Even / Odd · 1–18 / 19–36</span><strong>1 : 1</strong></div>
              </div>
              <p className="game-legal">
                <ShieldCheck size={13} /> Fictional play chips only · No cash value
              </p>
            </div>
          </section>
        </div>
      )}

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) setShowLeaderboard(false) }}
        >
          <section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="rt-lb-title">
            <header className="modal-header">
              <span className="modal-live"><span className="live-dot" /> LIVE STANDINGS</span>
              <button type="button" className="icon-button" onClick={() => setShowLeaderboard(false)} aria-label="Close">
                <X size={18} />
              </button>
            </header>
            <div className="game-content">
              <p className="eyebrow">FEST CASINO NIGHT</p>
              <h2 id="rt-lb-title">Leaderboard</h2>
              <div className="your-standing" style={{ margin: '14px 0', borderRadius: 4 }}>
                <div>
                  <span className="standing-label">YOUR RANK</span>
                  <strong>#{leaderboard.rank || '—'}</strong>
                </div>
                <div className="standing-right">
                  <span className="standing-label">YOUR CHIPS</span>
                  <strong><span className="coin-icon">◉</span> {fmt(player.balance)}</strong>
                </div>
              </div>
              <div className="leader-list" style={{ padding: 0 }}>
                {leaderboard.top.map((item, i) => (
                  <div className={`leader-row ${item.id === player.id ? 'you' : ''}`} key={item.id}>
                    <span className={`leader-rank rank-${i + 1}`}>
                      {i === 0 ? <Crown size={15} fill="currentColor" /> : String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="leader-avatar">{item.display_name.slice(0, 1).toUpperCase()}</span>
                    <div className="leader-person">
                      <strong>{item.display_name}{item.id === player.id && <small>YOU</small>}</strong>
                    </div>
                    <div className="leader-score">
                      <strong>{fmt(item.balance)}</strong>
                      <small>CHIPS</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
