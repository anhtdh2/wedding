export interface VietQrBank {
  code: string;
  name: string;
}

// Codes from https://api.vietqr.io/v2/banks (banks that accept transfers by QR)
export const VIET_QR_BANKS: VietQrBank[] = [
  { code: "VCB", name: "Vietcombank" },
  { code: "TCB", name: "Techcombank" },
  { code: "MB", name: "MBBank" },
  { code: "BIDV", name: "BIDV" },
  { code: "ICB", name: "VietinBank" },
  { code: "VBA", name: "Agribank" },
  { code: "ACB", name: "ACB" },
  { code: "VPB", name: "VPBank" },
  { code: "TPB", name: "TPBank" },
  { code: "STB", name: "Sacombank" },
  { code: "HDB", name: "HDBank" },
  { code: "VIB", name: "VIB" },
  { code: "SHB", name: "SHB" },
  { code: "MSB", name: "MSB" },
  { code: "OCB", name: "OCB" },
  { code: "EIB", name: "Eximbank" },
  { code: "SEAB", name: "SeABank" },
  { code: "LPB", name: "LPBank" },
  { code: "NAB", name: "NamABank" },
  { code: "ABB", name: "ABBANK" },
  { code: "BAB", name: "BacABank" },
  { code: "PVCB", name: "PVcomBank" },
  { code: "NCB", name: "NCB" },
  { code: "SCB", name: "SCB" },
  { code: "VAB", name: "VietABank" },
  { code: "VIETBANK", name: "VietBank" },
  { code: "VCCB", name: "VietCapitalBank" },
  { code: "KLB", name: "KienLongBank" },
  { code: "BVB", name: "BaoVietBank" },
  { code: "PGB", name: "PGBank" },
  { code: "SGICB", name: "SaigonBank" },
  { code: "SHBVN", name: "ShinhanBank" },
  { code: "WVN", name: "Woori" },
  { code: "CAKE", name: "CAKE" },
  { code: "TIMO", name: "Timo" },
];

const VIET_QR_IMAGE_BASE = "https://img.vietqr.io/image/";
const ACCOUNT_NUMBER_RE = /^[A-Z0-9]{4,19}$/i;

export function buildVietQrUrl(account: {
  bankName: string;
  accountNumber: string;
  accountName: string;
}): string | undefined {
  const bank = VIET_QR_BANKS.find((item) => item.name === account.bankName);
  if (!bank || !ACCOUNT_NUMBER_RE.test(account.accountNumber)) return undefined;
  const accountName = encodeURIComponent(account.accountName.trim());
  return `${VIET_QR_IMAGE_BASE}${bank.code}-${account.accountNumber}-compact2.png?accountName=${accountName}`;
}

export function isGeneratedQrUrl(url: string | undefined): boolean {
  return Boolean(url?.startsWith(VIET_QR_IMAGE_BASE));
}
