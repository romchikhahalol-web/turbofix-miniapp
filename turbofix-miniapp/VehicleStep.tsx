/**
 * VehicleStep — auto-service specific implementation of Step 3.
 *
 * This step is intentionally NOT generic. When adapting this template to
 * another niche, replace this file with a niche-appropriate component
 * (PatientStep, ServiceDetailStep, AddressStep, etc.) that populates
 * `data.vehicleFields` with whatever key-value pairs your niche needs.
 *
 * The parent App.tsx and all other steps remain unchanged.
 */
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { CAR_BRANDS, YEAR_RANGE } from '@/config/service'
import type { BookingData } from '@/types/booking'

interface VehicleStepProps {
  data: BookingData
  onChange: (data: Partial<BookingData>) => void
  onNext: () => void
}

interface Errors {
  brand?: string
  model?: string
  year?: string
}

const BRAND_OPTIONS = CAR_BRANDS.map((b) => ({ value: b, label: b }))

const YEAR_OPTIONS = Array.from(
  { length: YEAR_RANGE.max - YEAR_RANGE.min + 1 },
  (_, i) => {
    const y = YEAR_RANGE.max - i
    return { value: String(y), label: String(y) }
  },
)

// Helpers to read/write into the generic vehicleFields bag
const get = (fields: Record<string, string>, key: string) => fields[key] ?? ''
const set = (fields: Record<string, string>, key: string, value: string) => ({
  ...fields,
  [key]: value,
})

export function VehicleStep({ data, onChange, onNext }: VehicleStepProps) {
  const [errors, setErrors] = useState<Errors>({})
  const f = data.vehicleFields

  const update = (key: string, value: string) => {
    onChange({ vehicleFields: set(f, key, value) })
  }

  const validate = (): boolean => {
    const errs: Errors = {}
    if (!get(f, 'brand')) errs.brand = 'Укажите марку автомобиля'
    if (!get(f, 'model').trim()) errs.model = 'Укажите модель'
    if (!get(f, 'year')) errs.year = 'Укажите год выпуска'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (validate()) onNext()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-2 pb-5 animate-slide-up">
        <h2 className="text-2xl font-bold text-white mb-1">Ваш автомобиль</h2>
        <p className="text-white/45 text-[14px]">Расскажите о машине</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="flex flex-col gap-4 animate-slide-up">
          {/* Selected category badge */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)]">
            <span className="text-sm">🔍</span>
            <span className="text-sm font-medium text-[--color-accent]">{data.categoryLabel}</span>
          </div>

          <Select
            label="Марка"
            value={get(f, 'brand')}
            onChange={(e) => {
              update('brand', e.target.value)
              setErrors((p) => ({ ...p, brand: undefined }))
            }}
            options={BRAND_OPTIONS}
            placeholder="Выберите марку"
            error={errors.brand}
          />

          <Input
            label="Модель"
            value={get(f, 'model')}
            onChange={(e) => {
              update('model', e.target.value)
              setErrors((p) => ({ ...p, model: undefined }))
            }}
            placeholder="Camry, Polo, Solaris..."
            error={errors.model}
            autoComplete="off"
          />

          <Select
            label="Год выпуска"
            value={get(f, 'year')}
            onChange={(e) => {
              update('year', e.target.value)
              setErrors((p) => ({ ...p, year: undefined }))
            }}
            options={YEAR_OPTIONS}
            placeholder="Выберите год"
            error={errors.year}
          />

          <Input
            label="Гос. номер (необязательно)"
            value={get(f, 'plate')}
            onChange={(e) => update('plate', e.target.value.toUpperCase())}
            placeholder="А123БВ777"
            hint="Поможет нам быстрее идентифицировать машину"
            maxLength={9}
          />
        </div>
      </div>

      <div className="px-4 pb-6 pt-2 safe-bottom">
        <Button onClick={handleNext}>Выбрать время</Button>
      </div>
    </div>
  )
}
