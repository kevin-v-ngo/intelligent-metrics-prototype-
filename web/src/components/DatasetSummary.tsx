import { UploadSummary } from '../api/client';

interface DatasetSummaryProps {
  summary: UploadSummary | null;
}

export function DatasetSummary({ summary }: DatasetSummaryProps) {
  if (!summary) {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
        <p style={{ color: '#666' }}>No dataset loaded</p>
      </div>
    );
  }

  const { minT, maxT } = summary.timeRange;
  const minDate = new Date(minT * 1000).toISOString();
  const maxDate = new Date(maxT * 1000).toISOString();

  return (
    <div
      style={{
        padding: '1rem',
        backgroundColor: '#e8f5e9',
        borderRadius: '4px',
        fontSize: '0.875rem',
      }}
    >
      <h4 style={{ marginBottom: '0.5rem' }}>Dataset Loaded</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <div>
          <strong>Metrics:</strong> {summary.metricsCount}
        </div>
        <div>
          <strong>Series:</strong> {summary.seriesCount}
        </div>
        <div>
          <strong>Time Range:</strong>
        </div>
        <div style={{ fontSize: '0.75rem', paddingLeft: '1rem', color: '#555' }}>
          {minDate}
          <br />
          to
          <br />
          {maxDate}
        </div>
        <div>
          <strong>Parsed:</strong> {summary.parseStats.linesParsed.toLocaleString()} /{' '}
          {summary.parseStats.linesTotal.toLocaleString()}
        </div>
        {summary.parseStats.linesSkipped > 0 && (
          <div style={{ color: '#f57c00' }}>
            <strong>Skipped:</strong> {summary.parseStats.linesSkipped}
          </div>
        )}
      </div>
    </div>
  );
}
