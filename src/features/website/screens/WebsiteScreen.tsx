// src/features/website/screens/WebsiteScreen.tsx
// thrifts.co.ke, counted: visits, downloads and phone-app waiting-list sign-ups for the chosen period, where visitors
// came from (the ?s= tag on an ad or bio link, or the site that sent them), which page they arrived on (the home page,
// the Shop page or a search page), downloads by platform, and the waiting list itself.
// One count per person per day (reja: siteVisitService), so a refresh or a second tap is not counted twice.
// Drawing only: data from useWebsite.
import { t } from '../../../text/portalText';
import { formatCount, formatDateTime, relativeDay } from '../../../core/rules/formatRules';
import { downloadRate, pageLabel, platformLabel } from '../../../core/rules/siteRules';
import { PageHead } from '../../../ui/components/portalShell';
import { StatTile } from '../../../ui/components/statTile';
import { ShareBars } from '../../../ui/components/shareBars';
import { EmptyNote, ErrorNote, LoadingNote } from '../../../ui/components/stateNotes';
import { CopyIcon, RefreshIcon } from '../../../ui/components/portalIcons';
import { sourceLabel } from '../../online/hooks/useOnlineStores';
import { PERIODS, useWebsite } from '../hooks/useWebsite';

// ShareBars wants { key, count, pct }: the share of the total, rounded
function share<T>(rows: T[], key: (r: T) => string, count: (r: T) => number) {
  const total = rows.reduce((n, r) => n + count(r), 0);
  return rows.map((r) => ({ key: key(r), count: count(r), pct: total ? Math.round((count(r) / total) * 100) : null }));
}

export function WebsiteScreen() {
  const w = useWebsite();
  const f = w.funnel.data;
  const list = w.list.data;
  const loading = w.funnel.loading || w.list.loading;
  const rate = f ? downloadRate(f.totals.visits, f.totals.downloads) : null;

  return (
    <>
      <PageHead title={t('website.title')} sub={t('website.sub')}>
        <div className="seg" role="group" aria-label={t('website.period')}>
          {PERIODS.map((d) => (
            <button key={d} className={w.days === d ? 'on' : ''} onClick={() => w.setDays(d)}>{t(`website.days${d}`)}</button>
          ))}
        </div>
        <button className="btn" onClick={w.reload} disabled={loading}><RefreshIcon />{t('common.refresh')}</button>
      </PageHead>

      {w.funnel.error ? <ErrorNote message={w.funnel.error} onRetry={w.funnel.reload} /> : null}
      {!f && w.funnel.loading ? <LoadingNote /> : null}

      {f ? (
        <div className="stack" style={{ opacity: w.funnel.loading ? 0.7 : 1 }}>
          <div className="grid-tiles">
            <StatTile label={t('website.visits')} value={formatCount(f.totals.visits)} />
            <StatTile label={t('website.downloads')} value={formatCount(f.totals.downloads)} />
            <StatTile label={t('website.rate')} value={rate ?? '–'} foot={rate ? undefined : t('website.rateNone')} />
            <StatTile label={t('website.notifies')} value={formatCount(f.totals.notifies)} foot={t('website.notifiesFoot')} />
          </div>

          <section className="card">
            <div className="card-head"><span className="card-title">{t('website.sourcesTitle')}</span></div>
            {f.sources.length === 0 ? <EmptyNote>{t('website.none')}</EmptyNote> : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('website.colSource')}</th>
                      <th className="num">{t('website.colVisits')}</th>
                      <th className="num">{t('website.colDownloads')}</th>
                      <th className="num">{t('website.colNotifies')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {f.sources.map((s) => (
                      <tr key={s.source}>
                        <td>{sourceLabel(s.source)}</td>
                        <td className="num">{formatCount(s.visits)}</td>
                        <td className="num">{formatCount(s.downloads)}</td>
                        <td className="num">{formatCount(s.notifies)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid-2">
            <section className="card">
              <div className="card-head"><span className="card-title">{t('website.pagesTitle')}</span></div>
              <div className="card-body">
                {!f.visitsByPage ? <EmptyNote>{t('website.pagesSoon')}</EmptyNote>
                  : f.visitsByPage.length === 0 ? <EmptyNote>{t('website.none')}</EmptyNote>
                  : <ShareBars rows={share(f.visitsByPage, (r) => r.path, (r) => r.visits)} label={pageLabel} />}
              </div>
            </section>
            <section className="card">
              <div className="card-head"><span className="card-title">{t('website.platformTitle')}</span></div>
              <div className="card-body">
                {f.downloadsByPlatform.length === 0 ? <EmptyNote>{t('website.none')}</EmptyNote>
                  : <ShareBars rows={share(f.downloadsByPlatform, (r) => r.platform, (r) => r.count)} label={platformLabel} />}
              </div>
            </section>
          </div>
        </div>
      ) : null}

      <section className="card" style={{ marginTop: 'var(--s-l)' }}>
        <div className="card-head">
          <div className="stack-s" style={{ gap: 2 }}>
            <span className="card-title">{t('website.listTitle')}{list ? <span className="caption num"> · {formatCount(list.waiting)}</span> : null}</span>
            <span className="caption">{t('website.listSub')}</span>
          </div>
          <button className="btn" onClick={() => void w.copyAll()} disabled={!list || list.rows.length === 0}><CopyIcon />{t('website.copyAll')}</button>
        </div>
        {w.list.error ? <ErrorNote message={w.list.error} onRetry={w.list.reload} /> : null}
        {!list && w.list.loading ? <LoadingNote /> : null}
        {list && list.rows.length === 0 ? <EmptyNote>{t('website.none')}</EmptyNote> : null}
        {list && list.rows.length > 0 ? (
          <div className="list">
            {list.rows.map((r, i) => (
              <div key={`${r.contact}-${i}`} className="list-item">
                <div style={{ minWidth: 0 }}>
                  <div className="cell-main num ellipsis">{r.contact}</div>
                  <div className="cell-sub">{sourceLabel(r.source)}</div>
                </div>
                <span className="caption" title={formatDateTime(r.createdAt)}>{t('website.joined', { when: relativeDay(r.createdAt) })}</span>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </>
  );
}
