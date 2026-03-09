import { SERVICE_CONFIG } from '@/config/service'
import type { BookingData } from '@/types/booking'

interface SuccessStepProps {
  data: BookingData
}

export function SuccessStep({ data }: SuccessStepProps) {
  const date = data.preferredDate
    ? new Date(data.preferredDate + 'T00:00').toLocaleDateString('ru', {
        day: 'numeric',
        month: 'long',
      })
    : ''

  // Build vehicle summary from generic fields bag
  const vehicleSummary = [
    data.vehicleFields['brand'],
    data.vehicleFields['model'],
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="flex flex-col h-full items-center justify-center px-6 animate-scale-in">
      {/* Success icon with pulse */}
      <div className="relative mb-8">
        <div className="w-28 h-28 rounded-full bg-green-500/15 border-2 border-green-500/40 flex items-center justify-center">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="animate-scale-in">
            <path
              d="M10 24l10 10L38 14"
              stroke="#22c55e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div
          className="absolute inset-0 rounded-full border-2 border-green-500/30"
          style={{ animation: 'pulse-ring 2s ease-out infinite' }}
        />
        <div
          className="absolute inset-0 rounded-full border-2 border-green-500/20"
          style={{ animation: 'pulse-ring 2s ease-out infinite 0.5s' }}
        />
      </div>

      <h2 className="text-[28px] font-extrabold text-white text-center mb-3 leading-tight">
        Заявка отправлена!
      </h2>
      <p className="text-white/50 text-center text-[15px] leading-relaxed mb-8 max-w-xs">
        Мы свяжемся с вами для подтверждения записи.
      </p>

      <div className="w-full max-w-xs rounded-[20px] bg-white/5 border border-white/10 p-5 flex flex-col gap-3 mb-8">
        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Детали записи</p>
        <BookingRow label="Услуга" value={data.categoryLabel} />
        <div className="h-px bg-white/6" />
        {vehicleSummary && (
          <>
            <BookingRow label="Объект" value={vehicleSummary} />
            <div className="h-px bg-white/6" />
          </>
        )}
        <BookingRow label="Дата и время" value={`${date}, ${data.preferredTime}`} />
        <div className="h-px bg-white/6" />
        <BookingRow label="Контакт" value={data.phone} />
      </div>

      <p className="text-white/25 text-xs text-center">
        {SERVICE_CONFIG.name} · {SERVICE_CONFIG.phone}
      </p>
    </div>
  )
}

function BookingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-[13px] text-white/40 flex-shrink-0">{label}</span>
      <span className="text-[13px] font-semibold text-white/90 text-right">{value}</span>
    </div>
  )
}
