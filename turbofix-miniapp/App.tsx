import { useState, useCallback, useEffect } from 'react'
import { useTelegram } from '@/hooks/useTelegram'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { WelcomeStep } from '@/components/steps/WelcomeStep'
import { CategoryStep } from '@/components/steps/CategoryStep'
import { VehicleStep } from '@/components/steps/VehicleStep'
import { TimeStep } from '@/components/steps/TimeStep'
import { ContactStep } from '@/components/steps/ContactStep'
import { SuccessStep } from '@/components/steps/SuccessStep'
import { apiPost } from '@/lib/api'
import { SERVICE_CONFIG } from '@/config/service'
import type { BookingData, StepId } from '@/types/booking'

const STEP_ORDER: StepId[] = ['welcome', 'category', 'vehicle', 'time', 'contact', 'success']

const STEP_LABELS: Record<StepId, string> = {
  welcome: 'Приветствие',
  category: 'Проблема',
  vehicle: 'Автомобиль',
  time: 'Время',
  contact: 'Контакты',
  success: 'Готово',
}

const INITIAL_DATA: BookingData = {
  categoryId: '',
  categoryLabel: '',
  vehicleFields: {},
  preferredDate: '',
  preferredTime: '',
  name: '',
  phone: '',
  comment: '',
}

export default function App() {
  const { user } = useTelegram()
  const [stepId, setStepId] = useState<StepId>('welcome')
  const [data, setData] = useState<BookingData>(INITIAL_DATA)
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [animKey, setAnimKey] = useState(0)

  // Apply accent color from config to CSS variable at mount.
  // Components use var(--color-accent) — this is the single source of truth.
  useEffect(() => {
    document.documentElement.style.setProperty('--tg-theme-button-color', SERVICE_CONFIG.accentColor)
  }, [])

  const currentIndex = STEP_ORDER.indexOf(stepId)
  const isFlow = stepId !== 'welcome' && stepId !== 'success'
  const flowSteps = STEP_ORDER.slice(1, -1)
  const flowIndex = flowSteps.indexOf(stepId) + 1

  const goTo = useCallback((id: StepId) => {
    setAnimKey((k) => k + 1)
    setStepId(id)
  }, [])

  const goNext = useCallback(() => {
    const next = STEP_ORDER[currentIndex + 1]
    if (next) goTo(next)
  }, [currentIndex, goTo])

  const goBack = useCallback(() => {
    const prev = STEP_ORDER[currentIndex - 1]
    if (prev) goTo(prev)
  }, [currentIndex, goTo])

  const updateData = useCallback((patch: Partial<BookingData>) => {
    setData((d) => ({ ...d, ...patch }))
  }, [])

  const handleSubmit = async () => {
    setLoading(true)
    setSubmitError(null)

    try {
      await apiPost('/bookings', {
        ...data,
        telegramUserId: user?.id,
        telegramUsername: user?.username,
      })
      // Only navigate to success on confirmed server response
      goTo('success')
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Неизвестная ошибка. Проверьте соединение и попробуйте снова.'
      setSubmitError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = () => {
    setSubmitError(null)
    handleSubmit()
  }

  return (
    <div className="flex flex-col h-dvh max-w-md mx-auto overflow-hidden bg-[--color-bg]">
      {/* Progress bar — only during flow steps */}
      {isFlow && (
        <div className="flex-shrink-0">
          <div className="flex items-center px-4 pt-3 pb-0">
            <button
              onClick={goBack}
              className="flex items-center gap-1.5 text-white/50 hover:text-white/80 active:scale-95 transition-all text-sm font-medium"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M11 14L6 9l5-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Назад
            </button>
          </div>
          <StepIndicator
            current={flowIndex}
            total={flowSteps.length}
            label={STEP_LABELS[stepId]}
          />
        </div>
      )}

      {/* Step content */}
      <div key={animKey} className="flex-1 overflow-hidden flex flex-col step-enter">
        {stepId === 'welcome' && (
          <WelcomeStep onNext={goNext} userName={user?.first_name} />
        )}
        {stepId === 'category' && (
          <CategoryStep data={data} onChange={updateData} onNext={goNext} />
        )}
        {stepId === 'vehicle' && (
          <VehicleStep data={data} onChange={updateData} onNext={goNext} />
        )}
        {stepId === 'time' && (
          <TimeStep data={data} onChange={updateData} onNext={goNext} />
        )}
        {stepId === 'contact' && (
          <ContactStep
            data={data}
            onChange={updateData}
            onSubmit={handleSubmit}
            onRetry={handleRetry}
            loading={loading}
            submitError={submitError}
          />
        )}
        {stepId === 'success' && <SuccessStep data={data} />}
      </div>
    </div>
  )
}
