import { useState } from 'react';

interface SettingsPanelProps {
  apiKey: string;
  rememberKey: boolean;
  onSaveKey: (key: string, remember: boolean) => void;
}

export function SettingsPanel({ apiKey, rememberKey, onSaveKey }: SettingsPanelProps) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [localRemember, setLocalRemember] = useState(rememberKey);

  const handleSave = () => {
    onSaveKey(localKey, localRemember);
  };

  return (
    <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
      <h4 style={{ marginBottom: '0.5rem' }}>Settings</h4>
      <div style={{ marginBottom: '0.5rem' }}>
        <label htmlFor="apiKey" style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>
          OpenAI API Key
        </label>
        <input
          id="apiKey"
          type="password"
          value={localKey}
          onChange={(e) => setLocalKey(e.target.value)}
          placeholder="sk-..."
          style={{
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '0.875rem',
          }}
        />
        <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
          Leave empty if OPENAI_API_KEY environment variable is set
        </p>
      </div>
      <div style={{ marginBottom: '0.5rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem' }}>
          <input
            type="checkbox"
            checked={localRemember}
            onChange={(e) => setLocalRemember(e.target.checked)}
            style={{ marginRight: '0.5rem' }}
          />
          Remember key on this device (localStorage)
        </label>
      </div>
      <button
        onClick={handleSave}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Save
      </button>
    </div>
  );
}
