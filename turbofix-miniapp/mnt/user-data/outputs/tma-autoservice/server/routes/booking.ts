import { Router, type Request, type Response } from 'express'
import { createClient } from '@supabase/supabase-js'

export const bookingRouter = Router()

// ─── Supabase ────────────────────────────────────────────────────────────────

function getSupabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

// ─── Telegram helpers ────────────────────────────────────────────────────────

/**
 * Escapes user-supplied text before embedding it in a Telegram HTML message.
 * Without this, a user could inject arbitrary HTML tags into admin notifications.
 * Reference: https://core.telegram.org/bots/api#html-style
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function notifyAdmin(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID
  if (!token || !chatId) return

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
    }),
  })
}

// ─── Admin key middleware ─────────────────────────────────────────────────────

function requireAdminKey(req: Request, res: Response, next: () => void) {
  const adminKey = process.env.ADMIN_API_KEY
  if (!adminKey) {
    // If no key is configured, block the endpoint entirely
    res.status(503).json({ error: 'Admin access not configured' })
    return
  }
  const provided = req.headers['x-admin-key']
  if (provided !== adminKey) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  next()
}

// ─── POST /api/bookings ───────────────────────────────────────────────────────

bookingRouter.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body

    const required = ['categoryLabel', 'preferredDate', 'preferredTime', 'name', 'phone']
    const missing = required.filter((k) => !body[k])
    if (missing.length > 0) {
      res.status(400).json({ error: 'Missing required fields', fields: missing })
      return
    }

    const booking = {
      category_id: body.categoryId ?? null,
      category_label: body.categoryLabel,
      vehicle_fields: body.vehicleFields ?? {},
      preferred_date: body.preferredDate,
      preferred_time: body.preferredTime,
      client_name: body.name,
      client_phone: body.phone,
      comment: body.comment || null,
      telegram_user_id: body.telegramUserId ?? null,
      telegram_username: body.telegramUsername ?? null,
      status: 'new',
      created_at: new Date().toISOString(),
    }

    const supabase = getSupabase()
    let bookingId = 'demo-' + Date.now()

    if (supabase) {
      const { data, error } = await supabase
        .from('bookings')
        .insert(booking)
        .select('id')
        .single()

      if (error) throw error
      bookingId = data.id
    } else {
      console.log('[demo] Supabase not configured. Booking:', booking)
    }

    // All user content is escaped before being placed in HTML message
    const vf = booking.vehicle_fields as Record<string, string>
    const vehicleLine = [vf['brand'], vf['model'], vf['year'] ? `(${vf['year']})` : '', vf['plate'] ? `· ${vf['plate']}` : '']
      .filter(Boolean)
      .map(escapeHtml)
      .join(' ')

    const adminMsg =
      `🔔 <b>Новая заявка #${escapeHtml(String(bookingId))}</b>\n\n` +
      `🔧 <b>Услуга:</b> ${escapeHtml(booking.category_label)}\n` +
      (vehicleLine ? `🚗 <b>Объект:</b> ${vehicleLine}\n` : '') +
      `📅 <b>Дата:</b> ${escapeHtml(booking.preferred_date)} в ${escapeHtml(booking.preferred_time)}\n` +
      `👤 <b>Клиент:</b> ${escapeHtml(booking.client_name)}\n` +
      `📞 <b>Телефон:</b> ${escapeHtml(booking.client_phone)}\n` +
      (booking.comment ? `💬 <b>Комментарий:</b> ${escapeHtml(booking.comment)}\n` : '') +
      (booking.telegram_username ? `🤖 <b>TG:</b> @${escapeHtml(booking.telegram_username)}\n` : '')

    await notifyAdmin(adminMsg).catch(console.error)

    res.json({ success: true, bookingId })
  } catch (err) {
    console.error('Booking error:', err)
    res.status(500).json({ error: 'Не удалось сохранить заявку. Попробуйте ещё раз.' })
  }
})

// ─── GET /api/bookings ────────────────────────────────────────────────────────
// Protected by admin key. Not for public use.
// Call with header: x-admin-key: <your ADMIN_API_KEY>

bookingRouter.get('/', requireAdminKey, async (_req: Request, res: Response) => {
  const supabase = getSupabase()
  if (!supabase) {
    res.json({ bookings: [], demo: true })
    return
  }

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    res.status(500).json({ error: error.message })
    return
  }

  res.json({ bookings: data })
})
