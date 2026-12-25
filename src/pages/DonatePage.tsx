import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { loadDonation, solanaLink, type DonationState } from '../config/donate';
import { useText } from '../i18n/ui';

function SolanaDonation({ address }: { readonly address: string }) {
  const { ui } = useText();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (!canvas.current) return;
    void QRCode.toCanvas(canvas.current, solanaLink(address), {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#02040c', light: '#ffffff' },
    });
  }, [address]);

  const copyAddress = () =>
    navigator.clipboard.writeText(address).then(
      () => setCopy('copied'),
      () => setCopy('failed'),
    );

  return (
    <section aria-labelledby="solana">
      <h2 id="solana">{ui('solanaTitle')}</h2>
      <canvas ref={canvas} role="img" aria-label={ui('solanaAlt')} />
      <p>{ui('solanaText')}</p>
      <code className="address">{address}</code>
      <div className="actions">
        <button type="button" className="primary" onClick={() => void copyAddress()}>
          {ui('copyAddress')}
        </button>
        <a className="button" href={solanaLink(address)}>{ui('openWallet')}</a>
      </div>
      <p role="status">{copy !== 'idle' && ui(copy === 'copied' ? 'copied' : 'copyFailed')}</p>
      <p className="notice">{ui('solanaWarning')}</p>
    </section>
  );
}

export function DonatePage() {
  const { ui } = useText();
  const [state, setState] = useState<DonationState>({ kind: 'checking' });

  useEffect(() => {
    let active = true;
    void loadDonation().then((next) => active && setState(next));
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page" id="content" tabIndex={-1}>
      <h1>{ui('donateTitle')}</h1>
      {state.kind === 'checking' && <p role="status">{ui('loading')}</p>}
      {state.kind === 'empty' && <p className="notice">{ui('donateNotReady')}</p>}
      {state.kind === 'invalid' && <p role="alert" className="notice">{ui('donateInvalid')}</p>}
      {state.kind === 'ready' && (
        <div className="donation">
          {state.settings.qrisImage && (
            <section aria-labelledby="qris">
              <h2 id="qris">{ui('qrisTitle')}</h2>
              <img src={import.meta.env.BASE_URL + state.settings.qrisImage} alt={ui('qrisAlt')} />
              <p>{ui('qrisText', { name: state.settings.qrisReceiver })}</p>
              <a className="button" href={import.meta.env.BASE_URL + state.settings.qrisImage} download="qris-amba-network.jpg">
                {ui('qrisSave')}
              </a>
              <p>{ui('qrisPhone')}</p>
            </section>
          )}
          {state.settings.solanaAddress && <SolanaDonation address={state.settings.solanaAddress} />}
        </div>
      )}
    </main>
  );
}
