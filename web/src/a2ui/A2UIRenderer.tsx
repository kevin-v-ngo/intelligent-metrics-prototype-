import { LineChart } from './components/LineChart';
import { TextBlock } from './components/TextBlock';
import { ChipRow } from './components/ChipRow';

interface A2UIRendererProps {
  messages: any[];
  onChipClick?: (chip: string) => void;
}

export function A2UIRenderer({ messages, onChipClick }: A2UIRendererProps) {
  if (!messages || messages.length === 0) {
    return null;
  }

  return (
    <div>
      {messages.map((message, i) => {
        const { component, props } = message;

        switch (component) {
          case 'TextBlock':
            return <TextBlock key={i} {...props} />;

          case 'LineChart':
            return <LineChart key={i} {...props} />;

          case 'ChipRow':
            return <ChipRow key={i} {...props} onChipClick={onChipClick} />;

          default:
            console.warn('Unknown A2UI component:', component);
            return null;
        }
      })}
    </div>
  );
}
