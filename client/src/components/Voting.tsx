import { AlertTriangle, ShieldCheck, Copy, Printer } from 'lucide-react';
import { Modal } from './ui/Modal';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { Thumbprint } from './Thumbprint';
import type { BallotPosition } from '@/types';
import { useToast } from '@/store/ToastContext';
import { formatDateTime } from '@/lib/utils';
import Logo from '@/assets/nacos-logo.png';

export function VotingProgress({
  positions,
  selections,
}: {
  positions: BallotPosition[];
  selections: Record<string, string[]>;
}) {
  const total = positions.length;
  const done = positions.filter((p) => (selections[p.position.id]?.length ?? 0) > 0).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-charcoal-900">
          {done} of {total} offices marked
        </span>
        <span className="tabular-nums text-charcoal-500">{pct}%</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-charcoal-100">
        <div
          className="h-full rounded-full bg-ink-600 transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-label="Ballot progress"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

export function BallotReview({
  positions,
  selections,
  onEdit,
}: {
  positions: BallotPosition[];
  selections: Record<string, string[]>;
  onEdit: (positionId: string) => void;
}) {
  return (
    <ol className="divide-y divide-charcoal-200 overflow-hidden rounded-3xl border border-charcoal-200 bg-white">
      {positions.map((p, i) => {
        const chosen = selections[p.position.id] ?? [];
        const names = chosen
          .map((id) => p.candidates.find((c) => c.id === id)?.fullName)
          .filter(Boolean);
        return (
          <li
            key={p.position.id}
            className="fade-up flex items-center gap-4 px-6 py-5"
            style={{ ['--d' as string]: `${i * 60}ms` }}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center">
              {names.length > 0 ? (
                <Thumbprint size={30} className="text-ink-600" />
              ) : (
                <span className="h-10 w-10 border-2 border-dashed border-charcoal-300" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-charcoal-500">{p.position.title}</p>
              {names.length > 0 ? (
                <p className="mt-0.5 text-lg font-semibold text-charcoal-900">{names.join(', ')}</p>
              ) : (
                <p className="mt-0.5 flex items-center gap-1.5 font-medium text-gold-700">
                  <AlertTriangle size={15} /> Blank, you are abstaining
                </p>
              )}
            </div>
            <button
              onClick={() => onEdit(p.position.id)}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-green-700 hover:bg-green-50"
            >
              Change
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function VoteConfirmationModal({
  open,
  onClose,
  onConfirm,
  submitting,
  selectedCount,
  totalPositions,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  submitting: boolean;
  selectedCount: number;
  totalPositions: number;
}) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title="Submit your ballot?">
      <div className="flex gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink-50">
          <ShieldCheck size={22} className="text-ink-600" />
        </div>
        <div className="text-sm leading-relaxed text-charcoal-600">
          <p>
            You marked{' '}
            <strong className="text-charcoal-900">
              {selectedCount} of {totalPositions}
            </strong>{' '}
            offices.
          </p>
          <p className="mt-2 font-semibold text-charcoal-900">Submitting is final.</p>
          <p className="mt-2">Your ballot is stored without your name. No one can see how you voted.</p>
        </div>
      </div>
      <div className="mt-7 flex justify-end gap-3">
        <button className="btn-secondary" onClick={onClose} disabled={submitting}>
          Keep checking
        </button>
        <button className="btn-ink" onClick={onConfirm} disabled={submitting}>
          {submitting ? <LoadingSpinner size={16} className="text-white" /> : 'Submit vote'}
        </button>
      </div>
    </Modal>
  );
}

export function VoteReceiptCard({
  receiptCode,
  submittedAt,
  electionTitle,
  qrDataUrl,
}: {
  receiptCode: string;
  submittedAt?: string;
  electionTitle?: string;
  qrDataUrl?: string;
}) {
  const toast = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(receiptCode);
      toast.success('Receipt code copied');
    } catch {
      toast.error('Copy failed. Select the code and copy it manually.');
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="receipt-in overflow-hidden bg-white shadow-paper">
        <div className="relative overflow-hidden bg-green-950 px-6 pb-10 pt-8 text-white">
          <div className="flag-stripes absolute -right-10 -top-6 h-40 w-40 rotate-12 opacity-15" aria-hidden="true" />
          <div className="relative flex items-center gap-3">
            <img src={Logo} alt="" className="h-10 w-10 rounded-full bg-white p-0.5" />
            <p className="text-sm text-green-200">NACOS BUK vote receipt</p>
          </div>
          <div className="relative mt-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="display text-4xl">Vote recorded</h2>
              {electionTitle && <p className="mt-2 text-green-200">{electionTitle}</p>}
            </div>
            <Thumbprint size={64} animate className="shrink-0 text-ink-300" />
          </div>
        </div>
        <div className="perforated h-3 bg-green-950 text-white" aria-hidden="true" />

        <div className="px-6 pb-7 pt-3">
          {qrDataUrl && (
            <div className="flex justify-center">
              <img src={qrDataUrl} alt="Receipt QR code" className="h-40 w-40 border border-charcoal-200" />
            </div>
          )}

          <p className="mt-5 text-center text-sm text-charcoal-500">Your receipt code</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <code className="display-md rounded-xl bg-paper px-4 py-2.5 text-2xl tracking-wider text-charcoal-900">
              {receiptCode}
            </code>
            <button
              onClick={copy}
              className="rounded-full border border-charcoal-200 p-2.5 text-charcoal-600 hover:border-charcoal-900"
              aria-label="Copy receipt code"
            >
              <Copy size={16} />
            </button>
          </div>

          {submittedAt && (
            <p className="mt-3 text-center text-sm text-charcoal-500">
              Submitted {formatDateTime(submittedAt)}
            </p>
          )}

          <p className="mt-6 rounded-xl bg-paper p-4 text-center text-sm leading-relaxed text-charcoal-600">
            Keep this code until results are published. It proves your vote was counted and reveals
            nothing about your choices.
          </p>

          <button onClick={() => window.print()} className="btn-secondary mt-5 w-full">
            <Printer size={16} /> Print or save receipt
          </button>
        </div>
      </div>
    </div>
  );
}
