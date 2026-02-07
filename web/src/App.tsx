import { useState, useRef } from 'react';
import { FileUpload } from './components/FileUpload';
import { DatasetSummary } from './components/DatasetSummary';
import { SettingsPanel } from './components/SettingsPanel';
import { MetricsList } from './components/MetricsList';
import { ChatInterface, ChatInterfaceRef } from './components/ChatInterface';
import { A2UIRenderer } from './a2ui/A2UIRenderer';
import { useApiKey } from './hooks/useApiKey';
import { UploadSummary, AskResponse } from './api/client';

export default function App() {
  const [summary, setSummary] = useState<UploadSummary | null>(null);
  const [response, setResponse] = useState<AskResponse | null>(null);
  const { key, rememberKey, saveKey } = useApiKey();
  const chatRef = useRef<ChatInterfaceRef>(null);

  const handleUploadSuccess = (newSummary: UploadSummary) => {
    setSummary(newSummary);
    setResponse(null); // Clear previous response
  };

  const handleResponse = (newResponse: AskResponse) => {
    setResponse(newResponse);
  };

  const handleFollowupClick = (followup: string) => {
    // Auto-submit the followup question
    chatRef.current?.submitQuestion(followup);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Left Sidebar */}
      <div
        style={{
          width: '300px',
          padding: '1rem',
          backgroundColor: '#fafafa',
          borderRight: '1px solid #ddd',
          overflowY: 'auto',
        }}
      >
        <h2 style={{ marginBottom: '1rem' }}>DynamicMetrics</h2>
        <FileUpload onUploadSuccess={handleUploadSuccess} />
        <DatasetSummary summary={summary} />
        <MetricsList />
        <SettingsPanel apiKey={key} rememberKey={rememberKey} onSaveKey={saveKey} />
      </div>

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          padding: '2rem',
          overflowY: 'auto',
          backgroundColor: 'white',
        }}
      >
        <h1 style={{ marginBottom: '2rem' }}>Tsdump Agent</h1>

        <ChatInterface
          ref={chatRef}
          apiKey={key}
          hasDataset={summary !== null}
          onResponse={handleResponse}
        />

        {response && (
          <div style={{ marginTop: '2rem' }}>
            <A2UIRenderer
              messages={response.a2ui.messages}
              onChipClick={handleFollowupClick}
            />
          </div>
        )}

        {!summary && (
          <div
            style={{
              marginTop: '4rem',
              textAlign: 'center',
              color: '#666',
            }}
          >
            <h2>Welcome to DynamicMetrics</h2>
            <p style={{ marginTop: '1rem' }}>
              Upload a CockroachDB tsdump file to get started.
            </p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
              Supports plaintext, gzip (.gz), and zip (.zip) formats.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
