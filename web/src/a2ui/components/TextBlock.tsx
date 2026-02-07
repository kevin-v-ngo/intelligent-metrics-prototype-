interface TextBlockProps {
  text: string;
}

export function TextBlock({ text }: TextBlockProps) {
  return (
    <div
      style={{
        marginBottom: '1rem',
        padding: '1rem',
        backgroundColor: '#f5f5f5',
        borderRadius: '4px',
        lineHeight: '1.6',
      }}
    >
      {text}
    </div>
  );
}
