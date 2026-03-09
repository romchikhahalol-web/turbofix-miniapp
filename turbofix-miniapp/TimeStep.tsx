import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TIME_SLOTS, EXCLUDED_WEEK_DAYS, DATE_PICKER_DAYS } from '@/config/service'
import type { BookingData } from '@/types/booking'
import { format, addDays, startOfDay, isToday, isTomorrow, getDay } from 'date-fns'
import { ru } from 'date-fns/locale'

interface TimeStepProps {
  data: BookingData
  onChange: (data: Partial<BookingData>) => void
  onNext: () => void
}

/**
 * Generates upcoming available days based on config.
 * Working days / exclusions are defined in service.ts — not hardcoded here.
 */
function getAvailableDays(count: number, excludedDays: number[]): Date[] {
  const days: Date[] = []
  let d = startOfDay(new Date())
  while (days.length < count) {
    if (!excludedDays.includes(getDay(d))) {
      days.push(d)
    }
    d = addDays(d, 1)
  }
  return days
}

function dayLabel(d: Date): string {
  if (isToday(d)) return 'Сегодня'
  if (isTomorrow(d)) return 'Завтра'
  return format(d, 'EEE', { locale: ru })
}

export function TimeStep({ data, onChange, onNext }: TimeStepProps) {
  const [dateError, setDateError] = useState('')
  const [timeError, setTimeError] = useState('')

  const days = getAvailableDays(DATE_PICKER_DAYS, EXCLUDED_WEEK_DAYS)

  const handleNext = () => {
    let valid = true
    if (!data.preferredDate) {
      setDateError('Выберите дату')
      valid = false
    }
    if (!data.preferredTime) {
      setTimeError('Выберите время')
      valid = false
    }
    if (valid) onNext()
  }

  const selectDate = (d: Date) => {
    onChange({ preferredDate: format(d, 'yyyy-MM-dd'), preferredTime: '' })
    setDateError('')
    setTimeError('')
  }

  const selectTime = (t: string) => {
    onChange({ preferredTime: t })
    setTimeError('')
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-2 pb-4 animate-slide-up">
        <h2 className="text-2xl font-bold text-white mb-1">Выберите время</h2>
        <p className="text-white/45 text-[14px]">Когда вам удобно?</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-5">
        {/* Date picker */}
        <div className="animate-slide-up">
          <p className="text-sm font-medium text-white/50 mb-3">Дата</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {days.map((d, i) => {
              const val = format(d, 'yyyy-MM-dd')
              const selected = data.preferredDate === val
              return (
                <button
                  key={i}
                  onClick={() => selectDate(d)}
                  className={`
                    flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-[14px] border-2
                    transition-all duration-150 active:scale-[0.96] min-w-[68px]
                    ${selected
                      ? 'bg-[--color-accent] border-[--color-accent] shadow-lg'
                      : 'bg-white/5 border-white/8 hover:border-white/20'}
                  `}
                >
                  <span className={`text-[11px] font-semibold uppercase tracking-wider ${selected ? 'text-white/70' : 'text-white/40'}`}>
                    {dayLabel(d)}
                  </span>
                  <span className={`text-xl font-bold mt-0.5 ${selected ? 'text-white' : 'text-white/90'}`}>
                    {format(d, 'd')}
                  </span>
                  <span className={`text-[11px] font-medium ${selected ? 'text-white/60' : 'text-white/30'}`}>
                    {format(d, 'MMM', { locale: ru })}
                  </span>
                </button>
              )
            })}
          </div>
          {dateError && (
            <p className="text-xs text-red-400 mt-2 animate-fade-in">{dateError}</p>
          )}
        </div>

        {/* Time slots */}
        <div className="animate-slide-up">
          <p className="text-sm font-medium text-white/50 mb-3">Время записи</p>
          <div className="grid grid-cols-3 gap-2">
            {TIME_SLOTS.map((slot) => {
              const selected = data.preferredTime === slot.value
              return (
                <button
                  key={slot.value}
                  onClick={() => slot.available && selectTime(slot.value)}
                  disabled={!slot.available}
                  className={`
                    py-3 rounded-[12px] border-2 text-[15px] font-semibold
                    transition-all duration-150 active:scale-[0.96]
                    ${selected
                      ? 'bg-[--color-accent] border-[--color-accent] text-white shadow-md'
                      : slot.available
                        ? 'bg-white/5 border-white/8 text-white/80 hover:border-white/25'
                        : 'bg-white/2 border-white/5 text-white/20 cursor-not-allowed line-through'}
                  `}
                >
                  {slot.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-4 mt-3">
            <LegendDot color="bg-white/20" label="Занято" />
            <LegendDot color="bg-white/60" label="Свободно" />
            <LegendDot color="bg-[--color-accent]" label="Выбрано" />
          </div>

          {timeError && (
            <p className="text-xs text-red-400 mt-2 animate-fade-in">{timeError}</p>
          )}
        </div>
      </div>

      <div className="px-4 pb-6 pt-2 safe-bottom">
        <Button onClick={handleNext}>
          {data.preferredDate && data.preferredTime
            ? `Записаться на ${format(new Date(data.preferredDate + 'T00:00'), 'd MMM', { locale: ru })} в ${data.preferredTime}`
            : 'Выбрать время'}
        </Button>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-xs text-white/35">{label}</span>
    </div>
  )
}
