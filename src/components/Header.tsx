import { LogoMark } from './LogoMark';
import type { Language } from '../content/types';
import { useText, type MessageKey } from '../i18n/ui';
import { setLanguage } from '../state/progress';

const links: readonly { readonly route: string; readonly key: MessageKey }[] = [
  { route: '', key: 'home' },
  { route: 'history', key: 'history' },
  { route: 'challenge', key: 'challenge' },
  { route: 'donate', key: 'donate' },
];

const languages: readonly { readonly code: Language; readonly name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Bahasa Indonesia' },
];

export function Header({ route }: { readonly route: string }) {
  const { language, ui } = useText();
  return (
    <header className="header">
      <a className="brand" href="#/" aria-label="Amba Network">
        <LogoMark />
        <span aria-hidden="true">Amba<small>Network</small></span>
      </a>
      <nav aria-label={ui('mainMenu')}>
        {links.map((link) => (
          <a
            key={link.route}
            href={`#/${link.route}`}
            aria-current={route === link.route ? 'page' : undefined}
          >
            {ui(link.key)}
          </a>
        ))}
      </nav>
      <div className="languages" role="group" aria-label={ui('language')}>
        {languages.map(({ code, name }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-label={name}
            aria-pressed={language === code}
            onClick={() => setLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}
