interface ChipRowProps {
  chips: string[];
  onChipClick?: (chip: string) => void;
}

export function ChipRow({ chips, onChipClick }: ChipRowProps) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
      {chips.map((chip, i) => (
        <button
          key={i}
          onClick={() => onChipClick?.(chip)}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#e3f2fd',
            border: '1px solid #90caf9',
            borderRadius: '20px',
            cursor: onChipClick ? 'pointer' : 'default',
            fontSize: '0.875rem',
            color: '#1976d2',
          }}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
