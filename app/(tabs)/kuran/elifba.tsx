/**
 * Kur'an öğreniyorum: Elif Be (Kur'an'ı okuyabilenler için ayrı ekran; içerik src/ui/ElifbaIcerik.tsx).
 */
import { ElifbaIcerik } from '../../../src/ui/ElifbaIcerik';
import { Page } from '../../../src/ui/kit';

export default function Elifba() {
  return (
    <Page title="Elif Be" subtitle="Kur'an öğreniyorum">
      <ElifbaIcerik />
    </Page>
  );
}
