import type { ServiceCategory, TimeSlot } from '@/types/booking'

// ─────────────────────────────────────────────────────────────────────────────
// NICHE CONFIGURATION
//
// This is the primary customisation surface for adapting the template to a
// different service business. However, be honest about what this covers:
//
//   ✅ Covered by config alone:
//      - Branding (name, tagline, contacts, accent color)
//      - Service categories
//      - Working days / time slots
//
//   ❌ Requires code changes (swap out VehicleStep):
//      - The subject form (Step 3) — currently auto-service specific.
//        For a dental clinic you'd replace VehicleStep with PatientStep,
//        for beauty — ServiceDetailStep, etc.
//        The rest of the flow (App, ContactStep, SuccessStep) stays the same.
// ─────────────────────────────────────────────────────────────────────────────

export const SERVICE_CONFIG = {
  name: 'АвтоМастер',
  tagline: 'Профессиональный автосервис',
  description: 'Запишитесь онлайн за 2 минуты.\nМы перезвоним для подтверждения.',
  address: 'ул. Гаражная, 12, Москва',
  phone: '+7 (495) 123-45-67',
  workingHours: 'Пн–Сб, 9:00–19:00',

  /**
   * Accent color applied to --tg-theme-button-color CSS variable on mount.
   * All brand-colored elements (buttons, active states, progress bar) derive
   * from this via var(--color-accent) in index.css.
   * Telegram's own theme will override this if the user has a custom theme.
   */
  accentColor: '#3b82f6',
} as const

// ─── Working days ─────────────────────────────────────────────────────────────
// Array of day-of-week numbers (0 = Sunday, 6 = Saturday) to EXCLUDE.
// Currently excludes Sunday only. Add 6 to also exclude Saturday.
export const EXCLUDED_WEEK_DAYS: number[] = [0]

// How many days ahead to show in the date picker
export const DATE_PICKER_DAYS = 7

// ─── Categories ──────────────────────────────────────────────────────────────

export const CATEGORIES: ServiceCategory[] = [
  {
    id: 'diagnostics',
    icon: '🔍',
    label: 'Диагностика',
    description: 'Компьютерная диагностика всех систем',
  },
  {
    id: 'engine',
    icon: '⚙️',
    label: 'Двигатель',
    description: 'Ремонт и обслуживание двигателя',
  },
  {
    id: 'brakes',
    icon: '🛑',
    label: 'Тормоза',
    description: 'Замена колодок, дисков, суппортов',
  },
  {
    id: 'suspension',
    icon: '🔩',
    label: 'Подвеска',
    description: 'Ходовая часть и рулевое управление',
  },
  {
    id: 'electrics',
    icon: '⚡',
    label: 'Электрика',
    description: 'Проводка, аккумулятор, генератор',
  },
  {
    id: 'body',
    icon: '🔧',
    label: 'Кузовные работы',
    description: 'Покраска, рихтовка, сварка',
  },
  {
    id: 'tires',
    icon: '🔄',
    label: 'Шины и диски',
    description: 'Шиномонтаж, балансировка',
  },
  {
    id: 'oil',
    icon: '🛢️',
    label: 'ТО и масло',
    description: 'Плановое техобслуживание',
  },
]

// ─── Time slots ──────────────────────────────────────────────────────────────

export const TIME_SLOTS: TimeSlot[] = [
  { value: '09:00', label: '09:00', available: true },
  { value: '10:00', label: '10:00', available: true },
  { value: '11:00', label: '11:00', available: false },
  { value: '12:00', label: '12:00', available: true },
  { value: '13:00', label: '13:00', available: true },
  { value: '14:00', label: '14:00', available: false },
  { value: '15:00', label: '15:00', available: true },
  { value: '16:00', label: '16:00', available: true },
  { value: '17:00', label: '17:00', available: true },
  { value: '18:00', label: '18:00', available: false },
]

// ─── Auto-service specific ───────────────────────────────────────────────────
// Below this line: data used only by VehicleStep (auto niche).
// When adapting to another niche, replace VehicleStep and remove these.

export const CAR_BRANDS = [
  'Lada', 'Toyota', 'Kia', 'Hyundai', 'Volkswagen',
  'BMW', 'Mercedes-Benz', 'Audi', 'Nissan', 'Renault',
  'Ford', 'Chevrolet', 'Skoda', 'Mazda', 'Mitsubishi',
  'Honda', 'Subaru', 'Peugeot', 'Opel', 'Lexus',
  'Другой',
]

export const YEAR_RANGE = {
  min: 1990,
  max: new Date().getFullYear(),
}
