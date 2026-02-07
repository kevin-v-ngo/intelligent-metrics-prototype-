import { useState, useEffect } from 'react';
import { getMetrics, Metric } from '../api/client';

export function MetricsList() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const loadMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMetrics();
      setMetrics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  const filteredMetrics = metrics.filter((m) =>
    m.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div style={{ marginTop: '1rem' }}>
      <h4 style={{ marginBottom: '0.5rem' }}>Metrics</h4>
      <button
        onClick={loadMetrics}
        disabled={loading}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginBottom: '0.5rem',
          width: '100%',
        }}
      >
        {loading ? 'Loading...' : 'Load Metrics'}
      </button>
      {error && <p style={{ color: '#d32f2f', fontSize: '0.875rem' }}>{error}</p>}
      {metrics.length > 0 && (
        <>
          <input
            type="text"
            placeholder="Filter metrics..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              marginBottom: '0.5rem',
              fontSize: '0.875rem',
            }}
          />
          <div
            style={{
              maxHeight: '300px',
              overflowY: 'auto',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.75rem',
            }}
          >
            {filteredMetrics.map((metric) => (
              <div
                key={metric.name}
                style={{
                  padding: '0.5rem',
                  borderBottom: '1px solid #eee',
                }}
              >
                <div style={{ fontWeight: 'bold' }}>{metric.name}</div>
                <div style={{ color: '#666' }}>{metric.seriesCount} series</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
