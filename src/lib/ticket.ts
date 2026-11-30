import QRCode from "qrcode";
export async function ticketQrDataUrl(payload: string) { return QRCode.toDataURL(payload, { width: 280, margin: 1, color: { dark: "#11131a", light: "#ffffff" } }); }
