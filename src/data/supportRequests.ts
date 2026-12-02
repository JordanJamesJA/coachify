export const supportSubjects = [
  'Booking and scheduling',
  'Rescheduling or cancellation',
  'Coaches and sessions',
  'Account and settings',
  'Technical issue',
  'General feedback',
  'Other',
] as const

export const messageLimit = 500

export type SupportFields = { name: string; email: string; subject: string; message: string }
export type SupportErrors = Partial<Record<keyof SupportFields, string>>

export function validateSupportRequest(fields: SupportFields, emailValid: boolean): SupportErrors {
  const errors: SupportErrors = {}
  if (!fields.name.trim()) errors.name = 'Enter your name.'
  if (!fields.email.trim()) errors.email = 'Enter your email address.'
  else if (!emailValid) errors.email = 'Enter an email address in the correct format.'
  if (!supportSubjects.some((subject) => subject === fields.subject)) errors.subject = 'Select a topic.'
  if (!fields.message.trim()) errors.message = 'Enter a message.'
  else if (fields.message.length > messageLimit) errors.message = 'Use 500 characters or fewer.'
  return errors
}

export function storeSupportRequest(fields: SupportFields) {
  // Independent keys keep simultaneous requests from different tabs intact.
  const id = crypto.randomUUID()
  localStorage.setItem(`coachify.support.${id}`, JSON.stringify({
    id,
    name: fields.name.trim(),
    email: fields.email.trim(),
    subject: fields.subject,
    message: fields.message.trim(),
    submittedAt: new Date().toISOString(),
  }))
}
