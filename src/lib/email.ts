export interface EmailService { sendBookingConfirmation(to: string, bookingRef: string): Promise<void> }
export const emailService: EmailService = { async sendBookingConfirmation(to, bookingRef) { console.info(`[Lumora confirmation email] to=${to} booking=${bookingRef}`); } };
