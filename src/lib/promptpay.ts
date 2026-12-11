// PromptPay QR payload (EMVCo / Thai QR standard). Works with every Thai banking app.
const field = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;

function crc16(data: string) {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function isValidPromptPayId(id: string) {
  const d = id.replace(/\D/g, "");
  return d.length === 10 || d.length === 13 || d.length === 15;
}

export function promptPayPayload(id: string, amount: number) {
  const d = id.replace(/\D/g, "");
  const account =
    d.length >= 15 ? field("03", d) : d.length >= 13 ? field("02", d) : field("01", ("0000" + "66" + d.replace(/^0/, "")).slice(-13));
  const payload =
    field("00", "01") +
    field("01", "12") +
    field("29", field("00", "A000000677010111") + account) +
    field("58", "TH") +
    field("53", "764") +
    field("54", amount.toFixed(2)) +
    "6304";
  return payload + crc16(payload);
}

export function maskPromptPay(id: string) {
  const d = id.replace(/\D/g, "");
  return d.length <= 4 ? d : `${"x".repeat(d.length - 4)}${d.slice(-4)}`;
}
