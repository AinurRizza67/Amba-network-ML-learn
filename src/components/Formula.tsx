import katex from 'katex';
import { useMemo } from 'react';

export function Formula({ source }: { readonly source: string }) {
  const html = useMemo(
    () => katex.renderToString(source, { displayMode: true, throwOnError: false, trust: false }),
    [source],
  );
  return <div className="formula" dangerouslySetInnerHTML={{ __html: html }} />;
}
