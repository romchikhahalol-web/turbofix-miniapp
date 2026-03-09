import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import type { BookingData } from '@/types/booking'

interface ContactStepProps {
  data: BookingData
  onChange: (data: Partial<BookingData>) => void
  onSubmit: () => Promise<void>
  onRetry: () => void
  loading: boolean
  submitError: string | null
}

interface Errors {
  name?: string
  phone?: string
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  let d = digits
  if (d.startsWith('8') || d.startsWith('7')) d = d.slice(1)
  const slices = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)]
  let out = '+7'
  if (slices[0]) out += ` (${slices[0]}`
  if (slices[0].length === 3) out += ')'
  if (slices[1]) out += ` ${slices[1]}`
  if (slices[2]) out += `-${slices[2]}`
  if (slices[3]) out += `-${slices[3]}`
  return out
}

export function ContactStep({ data, onChange, onSubmit, onRetry, loading, submitError }: ContactStepProps) {
  const [errors, setErrors] = useState<Errors>({})

  const validate = (): boolean => {
    const errs: Errors = {}
    if (!data.name.trim() || data.name.trim().length < 2) {
      errs.name = 'Введите ваше имя (мин. 2 символа)'
    }
    const digits = data.phone.replace(/\D/g, '')
    if (digits.length < 10) {
      errs.phone = 'Введите корректный номер телефона'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async () => {
    if (validate()) await onSubmit()
  }

  const handlePhone = (raw: string) => {
    onChange({ phone: formatPhone(raw) })
    setErrors((p) => ({ ...p, phone: undefined }))
  }

  // Build a human-readable vehicle summary from the generic fields bag
  const vehicleSummary = [
    data.vehicleFields['brand'],
    data.vehicleFields['model'],
    data.vehicleFields['year'] ? `(${data.vehicleFields['year']})` : '',
  ]
    .filter(Boolean)
    .join(' ')

  const date = data.preferredDate
    ? new Date(data.preferredDate + 'T00:00').toLocaleDateString('ru', {
        day: 'numeric',
        month: 'long',
      })
    : ''

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-2 pb-5 animate-slide-up">
        <h2 className="text-2xl font-bold text-white mb-1">Ваши данные</h2>
        <p className="text-white/45 text-[14px]">Куда перезвонить для подтверждения</p>
      </div>

      {/* Booking summary */}
      <div className="mx-4 mb-4 px-4 py-3 rounded-[16px] bg-white/4 border border-white/8 animate-slide-up">
        <p className="text-xs text-white/40 font-medium mb-2 uppercase tracking-wider">Итог записи</p>
        <div className="flex flex-col gap-1">
          <SummaryRow emoji="🔍" label={data.categoryLabel} />
          {vehicleSummary && <SummaryRow emoji="🚗" label={vehicleSummary} />}
          <SummaryRow emoji="📅" label={`${date} в ${data.preferredTime}`} />
        </div>
      </div>

      {/* Error banner — shown inline above submit button */}
      {submitError && (
        <ErrorBanner message={submitError} onRetry={onRetry} />
      )}

      <div className="flex-1 overflow-y-auto px-4 pb-4 mt-2">
        <div className="flex flex-col gap-4 animate-slide-up">
          <Input
            label="Имя"
            value={data.name}
            onChange={(e) => {
              onChange({ name: e.target.value })
              setErrors((p) => ({ ...p, name: undefined }))
            }}
            placeholder="Как вас зовут?"
            error={errors.name}
            autoComplete="given-name"
          />

          <Input
            label="Телефон"
            value={data.phone}
            onChange={(e) => handlePhone(e.target.value)}
            placeholder="+7 (___) ___-__-__"
            error={errors.phone}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
          />

          <Textarea
            label="Комментарий (необязательно)"
            value={data.comment}
            onChange={(e) => onChange({ comment: e.target.value })}
            placeholder="Опишите проблему подробнее, если хотите..."
            hint="Поможет мастеру подготовиться заранее"
          />
        </div>
      </div>

      <div className="px-4 pb-6 pt-2 safe-bottom">
        <Button onClick={handleSubmit} loading={loading}>
          Отправить заявку
        </Button>
        <p className="text-center text-white/25 text-xs mt-3">
          Нажимая «Отправить», вы соглашаетесь с обработкой данных
        </p>
      </div>
    </div>
  )
}

function SummaryRow({ emoji, label }: { emoji: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm">{emoji}</span>
      <span className="text-[13px] font-medium text-white/70">{label}</span>
    </div>
  )
}
