// src/features/website/hooks/useWebsite.ts
// The Website tab's data: the funnel for the chosen period (GET /admin/site-funnel?days=) and the phone-app
// waiting list (GET /admin/site-notify), plus copying every contact at once for the day the app is out.
import { useState } from 'react';
import { getSiteFunnel, getSiteNotify } from '../../../core/services/portalRequests';
import { useLoad } from '../../shared/hooks/useLoad';
import { useToast } from '../../../ui/components/toastNote';
import { t } from '../../../text/portalText';

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export function useWebsite() {
  const [days, setDays] = useState<Period>(30);
  const funnel = useLoad(() => getSiteFunnel(days), [days]);
  const list = useLoad(getSiteNotify, []);
  const toast = useToast();

  async function copyAll() {
    const rows = list.data?.rows ?? [];
    try {
      await navigator.clipboard.writeText(rows.map((r) => r.contact).join('\n'));
      toast(t('website.copied', { n: rows.length }));
    } catch {
      toast(t('website.copyFailed'));
    }
  }

  return {
    days, setDays, funnel, list, copyAll,
    reload: () => { funnel.reload(); list.reload(); },
  };
}
