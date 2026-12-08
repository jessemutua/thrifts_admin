// src/features/questions/screens/QuestionsScreen.tsx
// The inbox for questions asked from the FAQs on thrifts.co.ke, and where they are answered.
// Every question shows exactly as it was typed. Nothing here is on the site until it is put there from this screen.
import { t } from '../../../text/portalText';
import { formatCount } from '../../../core/rules/formatRules';
import { PageHead } from '../../../ui/components/portalShell';
import { StatTile } from '../../../ui/components/statTile';
import { EmptyNote, ErrorNote, LoadingNote } from '../../../ui/components/stateNotes';
import { FILTERS, useQuestionInbox } from '../hooks/useQuestionInbox';

export function QuestionsScreen() {
  const q = useQuestionInbox();
  const d = q.data;

  return (
    <>
      <PageHead title={t('questions.title')} sub={t('questions.sub')}>
        <div className="seg" role="group" aria-label={t('questions.filter')}>
          {FILTERS.map((f) => (
            <button key={f} className={q.filter === f ? 'on' : ''} onClick={() => q.setFilter(f)}>
              {t(`questions.filter.${f}`)}
            </button>
          ))}
        </div>
      </PageHead>

      {q.error ? <ErrorNote message={q.error} onRetry={q.reload} /> : null}
      {q.actionError ? <div className="note-box error">{q.actionError}</div> : null}
      {!d && q.loading ? <LoadingNote /> : null}

      {d ? (
        <div className="stack" style={{ opacity: q.loading ? 0.6 : 1 }}>
          <div className="grid-tiles">
            <StatTile label={t('questions.total')} value={formatCount(d.counts.total)} />
            <StatTile label={t('questions.waiting')} value={formatCount(d.counts.waiting)} alert={d.counts.waiting > 0} />
            <StatTile label={t('questions.onSite')} value={formatCount(d.counts.onSite)} />
          </div>

          <section className="card">
            <div className="card-head">
              <span className="card-title">{t(`questions.filter.${q.filter}`)}</span>
              <span className="caption num">{d.questions.length}</span>
            </div>

            {d.questions.length === 0 ? (
              <EmptyNote>{t('questions.none')}</EmptyNote>
            ) : (
              <div className="list">
                {d.questions.map((item) => {
                  const busy = q.busyId === item.id;
                  const open = q.openId === item.id;
                  return (
                    <div key={item.id} className="list-item" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className={item.onSite ? 'badge' : 'badge plain'}>
                          {item.answered ? t('questions.tag.answered') : item.onSite ? t('questions.tag.waiting') : t(`questions.tag.${item.status}`)}
                        </span>
                        <span className="caption">{t('questions.from', { source: item.source })}</span>
                        {item.contact ? <span className="caption num">{item.contact}</span> : <span className="caption">{t('questions.noContact')}</span>}
                      </div>

                      <p style={{ margin: 0, fontWeight: 500 }}>{item.question}</p>

                      {item.answer && !open ? (
                        <p className="caption" style={{ margin: 0 }}>{item.answer}</p>
                      ) : null}

                      {open ? (
                        <div className="stack" style={{ width: '100%', gap: 8 }}>
                          <label className="field-label" htmlFor={`answer-${item.id}`}>{t('questions.answerLabel')}</label>
                          <textarea
                            id={`answer-${item.id}`}
                            className="textarea"
                            rows={4}
                            value={q.draft}
                            onChange={(e) => q.setDraft(e.target.value)}
                            placeholder={t('questions.answerPlaceholder')}
                          />
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button className="btn primary" disabled={busy || !q.canSend} onClick={() => q.sendAnswer(item.id)}>
                              {t('questions.publishAnswer')}
                            </button>
                            <button className="btn ghost" disabled={busy} onClick={q.cancelAnswer}>{t('questions.cancel')}</button>
                            {item.answered ? (
                              <button className="btn ghost" disabled={busy} onClick={() => q.clearAnswer(item.id)}>{t('questions.clearAnswer')}</button>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button className="btn primary" disabled={busy} onClick={() => q.startAnswer(item.id, item.answer)}>
                            {item.answered ? t('questions.editAnswer') : t('questions.answer')}
                          </button>
                          {!item.onSite ? (
                            <button className="btn ghost" disabled={busy} onClick={() => q.showOnSite(item.id)}>{t('questions.showOnSite')}</button>
                          ) : (
                            <button className="btn danger" disabled={busy} onClick={() => q.takeOffSite(item.id)}>{t('questions.takeOffSite')}</button>
                          )}
                          {item.status === 'hidden' ? (
                            <button className="btn ghost" disabled={busy} onClick={() => q.backToInbox(item.id)}>{t('questions.backToInbox')}</button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <p className="caption">{t('questions.gateNote')}</p>
        </div>
      ) : null}
    </>
  );
}
