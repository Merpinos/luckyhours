import React, { useMemo, useState } from 'react'
import { CheckCircle2, Send, X } from 'lucide-react'
import BarnabyAvatar from './BarnabyAvatar'

const INITIAL = { name: '', email: '', age: '', comment: '' }

function fieldError(field, value) {
  const text = value.trim()
  if (field === 'name') {
    if (!text) return 'The name field is emptier than the chip rack. Add a name, 3–24 characters.'
    if (text.length < 3) return 'That name barely made it past the velvet rope. Use at least 3 characters.'
    if (text.length > 24) return 'That name needs its own table. Keep it to 24 characters or fewer.'
  }
  if (field === 'email') {
    if (!text) return 'An email can’t hide behind the curtain. Add one like name@example.com.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return 'That email lost its @ on the way in. Try name@example.com.'
  }
  if (field === 'age') {
    if (!text) return 'The age field is playing peekaboo. Enter a number from 16 to 99.'
    const number = Number(text)
    if (!Number.isInteger(number) || number < 16 || number > 99) return 'That number is outside the guest list. Enter a whole number from 16 to 99.'
  }
  if (field === 'comment') {
    if (!text) return 'That review is a silent movie. Add a comment of 12–280 characters.'
    if (text.length < 12) return 'That review is too short to get a close-up. Write at least 12 characters.'
    if (text.length > 280) return 'That review needs an intermission. Keep it under 280 characters.'
  }
  return ''
}

function loadVisitorReviews() {
  try {
    const saved = JSON.parse(window.localStorage.getItem('lucky_hours_visitor_reviews') || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function RoastMyForm({ era = 'now', onClose, onMascotSpeak }) {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const visitorReviews = useMemo(loadVisitorReviews, [submitted])

  const onChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setSubmitted(false)
    if (!errors[name]) return
    const next = { ...errors }
    const message = fieldError(name, value)
    if (message) next[name] = message
    else delete next[name]
    setErrors(next)
    if (Object.keys(next).length === 0) onMascotSpeak('There we go. Even the form can feel the pressure lifting.', 'HAPPY')
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = Object.fromEntries(Object.keys(INITIAL).map((field) => [field, fieldError(field, values[field])]).filter(([, message]) => message))
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setSubmitted(false)
      onMascotSpeak(nextErrors[Object.keys(nextErrors)[0]], 'SMUG')
      return
    }

    const saved = loadVisitorReviews()
    const record = { id: window.crypto?.randomUUID?.() || `${Date.now()}`, name: values.name.trim(), email: values.email.trim(), age: Number(values.age), comment: values.comment.trim(), createdAt: new Date().toISOString() }
    try {
      window.localStorage.setItem('lucky_hours_visitor_reviews', JSON.stringify([record, ...saved]))
    } catch {
      onMascotSpeak('Lovely review. My filing cabinet is full, so please screenshot the confirmation.', 'HAPPY')
      setSubmitted(true)
      return
    }
    setValues(INITIAL)
    setErrors({})
    setSubmitted(true)
    onMascotSpeak('A five-star move—your review is saved. You have excellent form.', 'HAPPY')
  }

  const renderFieldError = (field) => errors[field] && <span className="roast-field-error" id={`roast-${field}-error`}>{errors[field]}</span>

  return (
    <div className="modal-backdrop roast-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`roast-modal office-era-${era}`} role="dialog" aria-modal="true" aria-labelledby="roast-title">
        <header className="roast-header">
          <div><p className="eyebrow">DROP 8 · ROAST MY FORM</p><h2 id="roast-title">Leave a little feedback</h2><p>Quick form. Honest review. Barnaby’s notes are about the fields, promise.</p></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close Roast My Form"><X size={18} /></button>
        </header>
        <div className="roast-mascot-row"><BarnabyAvatar mood={Object.keys(errors).length ? 'SMUG' : 'HAPPY'} era={era} size="sm" /><div><strong>BARNABY’S FORM CHECK</strong><span>{Object.keys(errors).length ? 'Smug, but ready to help.' : 'No hard feelings. Just good form.'}</span></div><span className={`mood-pill mood-${Object.keys(errors).length ? 'smug' : 'happy'}`}>{Object.keys(errors).length ? 'SMUG' : 'HAPPY'}</span></div>
        <form className="roast-form" onSubmit={submit} noValidate>
          <div className="roast-field"><label htmlFor="roast-name">Display name</label><input id="roast-name" name="name" value={values.name} onChange={onChange} minLength={3} maxLength={24} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'roast-name-error' : undefined} placeholder="At least 3 characters" />{renderFieldError('name')}</div>
          <div className="roast-field"><label htmlFor="roast-email">Email</label><input id="roast-email" name="email" type="email" value={values.email} onChange={onChange} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'roast-email-error' : undefined} placeholder="name@example.com" />{renderFieldError('email')}</div>
          <div className="roast-field"><label htmlFor="roast-age">Age</label><input id="roast-age" name="age" type="number" inputMode="numeric" value={values.age} onChange={onChange} min="16" max="99" aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? 'roast-age-error' : undefined} placeholder="16–99" />{renderFieldError('age')}</div>
          <div className="roast-field"><label htmlFor="roast-comment">Your review</label><textarea id="roast-comment" name="comment" value={values.comment} onChange={onChange} minLength={12} maxLength={280} rows={3} aria-invalid={Boolean(errors.comment)} aria-describedby={errors.comment ? 'roast-comment-error' : undefined} placeholder="What did you think? (12–280 characters)" />{renderFieldError('comment')}</div>
          {submitted && <div className="roast-success" role="status"><CheckCircle2 size={17} /><div><strong>Review saved on this device.</strong><span>It’s stored separately from the decoded legacy ledger. {visitorReviews.length} visitor {visitorReviews.length === 1 ? 'review' : 'reviews'} saved.</span></div></div>}
          <button className="roast-submit" type="submit"><Send size={15} /> Send my review</button>
          <p className="roast-privacy">Email is checked for format, then kept only in this browser’s local review list.</p>
        </form>
      </section>
    </div>
  )
}
