/**
 * Core booking types.
 *
 * `vehicleFields` is a generic key-value bag that each niche's VehicleStep
 * populates differently. The server receives and stores it as-is.
 * This keeps the shared flow (App, ContactStep, SuccessStep) niche-agnostic.
 */
export interface BookingData {
  // Step 2 — Category
  categoryId: string
  categoryLabel: string

  // Step 3 — Niche-specific subject fields (car, patient info, address, etc.)
  // Populated by VehicleStep; structure defined in config/service.ts
  vehicleFields: Record<string, string>

  // Step 4 — Time
  preferredDate: string
  preferredTime: string

  // Step 5 — Contact
  name: string
  phone: string
  comment: string
}

/**
 * Step IDs for the booking flow.
 * 'vehicle' is intentionally named generically — rename the step file per niche
 * but keep the StepId consistent so App.tsx routing doesn't need to change.
 */
export type StepId = 'welcome' | 'category' | 'vehicle' | 'time' | 'contact' | 'success'

export interface ServiceCategory {
  id: string
  icon: string
  label: string
  description: string
}

export interface TimeSlot {
  value: string
  label: string
  available: boolean
}
