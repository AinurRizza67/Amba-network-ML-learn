import config from './donate.json';

export interface DonationSettings {
  readonly solanaAddress: string;
  readonly qrisImage: string;
  readonly qrisReceiver: string;
}

export type DonationState =
  | { readonly kind: 'checking' | 'empty' | 'invalid' }
  | { readonly kind: 'ready'; readonly settings: DonationSettings };

const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const IMAGE = /^donate\/[a-z0-9-]+\.(png|webp|jpg)$/;

async function digest(data: BufferSource): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function addressIsValid(): Promise<boolean> {
  if (!ADDRESS.test(config.solanaAddress)) return false;
  const actual = await digest(new TextEncoder().encode(config.solanaAddress));
  return actual === config.solanaAddressSha256;
}

async function imageIsValid(): Promise<boolean> {
  if (!IMAGE.test(config.qrisImage)) return false;
  const response = await fetch(`${import.meta.env.BASE_URL}${config.qrisImage}`);
  return response.ok && (await digest(await response.arrayBuffer())) === config.qrisImageSha256;
}

export async function loadDonation(): Promise<DonationState> {
  const { solanaAddress, qrisImage, qrisReceiver } = config;
  if (!solanaAddress && !qrisImage) return { kind: 'empty' };
  try {
    const results = await Promise.all([
      solanaAddress ? addressIsValid() : true,
      qrisImage ? imageIsValid() : true,
    ]);
    if (results.includes(false)) return { kind: 'invalid' };
    return { kind: 'ready', settings: Object.freeze({ solanaAddress, qrisImage, qrisReceiver }) };
  } catch {
    return { kind: 'invalid' };
  }
}

export const solanaLink = (address: string): string => `solana:${address}?label=Amba%20Network`;
