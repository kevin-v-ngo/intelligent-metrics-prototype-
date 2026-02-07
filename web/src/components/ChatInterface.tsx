import { useState, forwardRef, useImperativeHandle } from 'react';
import { askQuestion, AskResponse } from '../api/client';

interface ChatInterfaceProps {
  apiKey: string;
  hasDataset: boolean;
  onResponse: (response: AskResponse) => void;
}

export interface ChatInterfaceRef {
  submitQuestion: (question: string) => void;
}

export const ChatInterface = forwardRef<ChatInterfaceRef, ChatInterfaceProps>(
  ({ apiKey, hasDataset, onResponse }, ref) => {
    const [question, setQuestion] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const doSubmit = async (q: string) => {
      if (!q.trim()) return;

      setLoading(true);
      setError(null);

      try {
        const response = await askQuestion(q, apiKey || undefined);
        onResponse(response);
        setQuestion('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to get response');
      } finally {
        setLoading(false);
      }
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      await doSubmit(question);
    };

    // Expose submitQuestion method to parent
    useImperativeHandle(ref, () => ({
      submitQuestion: (q: string) => {
        setQuestion(q);
        doSubmit(q);
      },
    }));

    const canAsk = hasDataset && !loading;

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your tsdump data..."
            disabled={!canAsk}
            style={{
              flex: 1,
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem',
            }}
          />
          <button
            type="submit"
            disabled={!canAsk}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: canAsk ? '#1976d2' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: canAsk ? 'pointer' : 'not-allowed',
              fontSize: '1rem',
              fontWeight: 'bold',
            }}
          >
            {loading ? 'Asking...' : 'Ask'}
          </button>
        </div>
        {!hasDataset && (
          <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
            Upload a tsdump file first
          </p>
        )}
      </form>
      {error && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#ffebee',
            border: '1px solid #ef5350',
            borderRadius: '4px',
            marginBottom: '1rem',
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
});

ChatInterface.displayName = 'ChatInterface';

interface FollowupChipsProps {
  followups: string[];
  onClick: (followup: string) => void;
}

export function FollowupChips({ followups, onClick }: FollowupChipsProps) {
  if (followups.length === 0) return null;

  return (
    <div style={{ marginTop: '1rem' }}>
      <h4 style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
        Suggested follow-ups:
      </h4>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {followups.map((followup, i) => (
          <button
            key={i}
            onClick={() => onClick(followup)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#e3f2fd',
              border: '1px solid #90caf9',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: '#1976d2',
            }}
          >
            {followup}
          </button>
        ))}
      </div>
    </div>
  );
}
