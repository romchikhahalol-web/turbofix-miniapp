# Service Booking — Telegram Mini App Template

Production-ready Telegram Mini App для онлайн-записи на услуги.
Текущая реализация — автосервис. Адаптация под другую нишу требует замены одного компонента.

## Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Integration**: Telegram WebApp API + Bot admin notifications

## Быстрый старт

```bash
npm install
cp .env.example .env     # заполнить нужные переменные
# Выполнить supabase-migration.sql в Supabase SQL Editor
npm run dev:all           # запускает Vite (:3000) и Express (:4000) параллельно
```

Vite автоматически проксирует `/api/*` → `localhost:4000` в dev-режиме.
В продакшене установи `VITE_API_URL=https://your-backend.com`.

## Адаптация под другую нишу

### Что меняется через config (`src/config/service.ts`):
- Название, адрес, телефон, accent color
- Категории услуг (иконки, описания)
- Рабочие дни (`EXCLUDED_WEEK_DAYS`) и временные слоты

### Что требует замены кода:
**Шаг 3 (форма объекта записи)** — файл `src/components/steps/VehicleStep.tsx`.

Это сознательное решение: форма для автомобиля принципиально отличается от формы
для пациента (стоматология), описания работ (ремонт) или адреса (выездной сервис).
Общий flow (App → CategoryStep → [NicheStep] → TimeStep → ContactStep → SuccessStep)
остаётся неизменным. `vehicleFields: Record<string, string>` в типе `BookingData`
является универсальным контейнером — NicheStep просто заполняет его своими ключами.

### Пример для стоматологии:
1. Скопировать `VehicleStep.tsx` → `PatientStep.tsx`
2. Заменить поля (жалобы, сторона, последний визит)
3. Обновить `App.tsx`: импорт `PatientStep`, убрать авто-специфику из `service.ts`

## Структура

```
src/
├── components/
│   ├── ui/               Button, Card, Input, StepIndicator, ErrorBanner
│   └── steps/            WelcomeStep, CategoryStep, VehicleStep*, TimeStep, ContactStep, SuccessStep
├── lib/
│   └── api.ts            Централизованный HTTP клиент (VITE_API_URL)
├── config/
│   └── service.ts        Основная точка кастомизации
├── hooks/
│   └── useTelegram.ts    Telegram WebApp API
└── App.tsx               Оркестратор шагов + error handling

server/
├── index.ts
└── routes/booking.ts     POST (public) + GET (admin key protected)

* VehicleStep — нише-специфичный, заменяется при адаптации
```

## API

### POST /api/bookings
Публичный. Создаёт заявку, отправляет Telegram-уведомление администратору.

### GET /api/bookings
Защищён заголовком `x-admin-key: <ADMIN_API_KEY>`. Возвращает последние 50 заявок.

## Деплой

**Frontend** → Vercel / Netlify:
```bash
npm run build   # → dist/
# Установить VITE_API_URL в env настройках платформы
```

**Backend** → Railway / Render / VPS:
```bash
npm run server
# Установить все переменные из .env.example
```
