// src/features/questions/hooks/useQuestionInbox.ts
// The questions people ask from the FAQs on thrifts.co.ke.
//
// A question arrives as 'new': in this inbox, NOT on the site. It reaches the site on one tap here, either with an
// answer or marked as waiting for one. That tap is the only thing standing between a stranger's typing and the
// front page, so nothing in here publishes by itself.
import { useState } from 'react';
import { getSiteQuestions, saveSiteQuestion } from '../../../core/services/portalRequests';
import { errorText, useLoad } from '../../shared/hooks/useLoad';

export const FILTERS = ['new', 'shown', 'answered', 'hidden', 'all'] as const;
export type Filter = (typeof FILTERS)[number];

export function useQuestionInbox() {
  const [filter, setFilter] = useState<Filter>('new');
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const loaded = useLoad(() => getSiteQuestions(filter), [filter]);

  function startAnswer(id: string, existing: string | null) {
    setActionError(null);
    setOpenId(id);
    setDraft(existing ?? '');
  }

  function cancelAnswer() {
    setOpenId(null);
    setDraft('');
  }

  async function run(id: string, body: { answer?: string | null; status?: string }) {
    setActionError(null);
    setBusyId(id);
    try {
      await saveSiteQuestion(id, body);
      cancelAnswer();
      loaded.reload();
    } catch (err) {
      setActionError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  return {
    ...loaded,
    filter,
    setFilter: (next: Filter) => {
      cancelAnswer();
      setFilter(next);
    },
    openId,
    draft,
    setDraft,
    startAnswer,
    cancelAnswer,
    busyId,
    actionError,
    // Writing an answer publishes it answered. The textarea is the only way to set 'answered'.
    sendAnswer: (id: string) => run(id, { answer: draft.trim() }),
    clearAnswer: (id: string) => run(id, { answer: '' }),
    // One tap: put an unanswered question on the site, marked as waiting.
    showOnSite: (id: string) => run(id, { status: 'shown' }),
    takeOffSite: (id: string) => run(id, { status: 'hidden' }),
    backToInbox: (id: string) => run(id, { status: 'new' }),
    canSend: draft.trim().length > 0,
  };
}
