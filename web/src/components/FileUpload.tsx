import { useState } from 'react';
import { uploadTsdump, UploadSummary } from '../api/client';

interface FileUploadProps {
  onUploadSuccess: (summary: UploadSummary) => void;
}

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const summary = await uploadTsdump(file);
      onUploadSuccess(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      <h3 style={{ marginBottom: '0.5rem' }}>Upload Tsdump</h3>
      <input
        type="file"
        onChange={handleFileChange}
        disabled={uploading}
        accept=".tsdump,.gob,.gz,.zip"
        style={{
          display: 'block',
          marginBottom: '0.5rem',
          padding: '0.5rem',
          border: '1px solid #ddd',
          borderRadius: '4px',
          width: '100%',
        }}
      />
      {uploading && <p style={{ color: '#666' }}>Uploading and parsing...</p>}
      {error && (
        <p style={{ color: '#d32f2f', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Error: {error}
        </p>
      )}
    </div>
  );
}
