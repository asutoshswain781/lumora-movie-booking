export type PaymentRequest = { amountPaise: number; cardNumber: string; cvv: string };
export type PaymentResult = { success: boolean; reference: string; message?: string };
export interface PaymentProvider { charge(request: PaymentRequest): Promise<PaymentResult> }
export class MockPaymentProvider implements PaymentProvider {
  async charge(request: PaymentRequest): Promise<PaymentResult> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const success = request.cardNumber.replace(/\s/g, "").endsWith("4242") && request.cvv.length >= 3;
    return { success, reference: `MOCK-${Date.now().toString(36).toUpperCase()}`, message: success ? undefined : "Payment declined. Try a card number ending in 4242." };
  }
}
export const paymentProvider: PaymentProvider = new MockPaymentProvider();
