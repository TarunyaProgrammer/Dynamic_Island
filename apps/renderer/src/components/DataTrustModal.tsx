import React, { useState } from 'react';
import { ConfirmationModal } from './ConfirmationModal';

interface DataTrustModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const reason = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

export const DataTrustModal: React.FC<DataTrustModalProps> = ({ isOpen, onClose }) => {
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [restorePath, setRestorePath] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  if (!isOpen) return null;

  const show = (text: string, isError = false) => {
    setMessage(text);
    setFailed(isError);
  };

  const run = async (task: () => Promise<string | null>) => {
    try {
      const result = await task();
      show(result ? `Saved: ${result}` : 'Cancelled.');
    } catch (error) {
      show(reason(error, 'Could not complete that action.'), true);
    }
  };

  const preview = async () => {
    try {
      const found = await window.beacon.data.previewImport();
      setRestorePath(found?.filePath ?? null);
      if (!found) {
        show('Cancelled.');
        return;
      }
      const records = Object.values(found.counts).reduce((sum, count) => sum + count, 0);
      show(`Ready to restore ${records} records. Beacon will create a safety backup first.`);
    } catch (error) {
      setRestorePath(null);
      show(reason(error, 'Could not inspect export.'), true);
    }
  };

  const restore = async (filePath: string) => {
    setIsConfirming(false);
    setIsRestoring(true);
    show('Restoring…');
    try {
      await window.beacon.data.importJson(filePath);
      setRestorePath(null);
      show('Restore completed. A pre-restore backup was created.');
    } catch (error) {
      show(`Could not restore the data. ${reason(error, 'Please try again.')}`, true);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Data and backups">
      <div className="modal-content" style={{ width: 470 }}>
        <h2 style={{ marginTop: 0 }}>Your data stays yours</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Backups stay on this Mac. Exports never include AI credentials.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="btn-ghost" disabled={isRestoring} onClick={() => run(() => window.beacon.data.createBackup())}>
            Create local backup
          </button>
          <button className="btn-ghost" disabled={isRestoring} onClick={() => run(() => window.beacon.data.exportJson())}>
            Export all Beacon data (.json)
          </button>
          <button className="btn-ghost" disabled={isRestoring} onClick={() => run(() => window.beacon.data.exportCsv('goals'))}>
            Export goals (.csv)
          </button>
          <button className="btn-ghost" disabled={isRestoring} onClick={() => run(() => window.beacon.data.exportCsv('progress'))}>
            Export progress (.csv)
          </button>
          <button className="btn-ghost" disabled={isRestoring} onClick={preview}>
            Preview a restore
          </button>
          {restorePath && (
            <button className="btn-primary" disabled={isRestoring} onClick={() => setIsConfirming(true)}>
              {isRestoring ? 'Restoring…' : 'Apply restored data'}
            </button>
          )}
        </div>
        {message && (
          <p
            role={failed ? 'alert' : 'status'}
            style={{
              marginTop: 14,
              color: failed ? 'var(--accent-rose)' : 'var(--text-secondary)',
              fontSize: 12,
              wordBreak: 'break-word',
            }}
          >
            {message}
          </p>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button className="btn-primary" disabled={isRestoring} onClick={onClose}>
            Done
          </button>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isConfirming && restorePath !== null}
        title="Restore this data?"
        message="It replaces the data that is in Beacon now. Beacon creates a safety backup first."
        confirmLabel="Restore"
        onConfirm={() => restorePath && void restore(restorePath)}
        onCancel={() => setIsConfirming(false)}
      />
    </div>
  );
};
