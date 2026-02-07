import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface LineChartProps {
  title: string;
  xLabel: string;
  yLabel: string;
  series: Array<{
    label: string;
    points: [number, number][];
  }>;
}

const COLORS = [
  '#1976d2',
  '#d32f2f',
  '#388e3c',
  '#f57c00',
  '#7b1fa2',
  '#0097a7',
  '#c2185b',
  '#5d4037',
  '#455a64',
  '#e64a19',
  '#512da8',
  '#00796b',
];

export function LineChart({ title, xLabel, yLabel, series }: LineChartProps) {
  // Transform series data to Recharts format
  // Recharts expects data as: [{ time: ..., series1: ..., series2: ... }]
  const data = transformToRechartsFormat(series);

  return (
    <div
      style={{
        marginBottom: '2rem',
        padding: '1rem',
        border: '1px solid #ddd',
        borderRadius: '4px',
        backgroundColor: 'white',
      }}
    >
      <h3 style={{ marginBottom: '1rem' }}>{title}</h3>
      <ResponsiveContainer width="100%" height={400}>
        <RechartsLineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            label={{ value: xLabel, position: 'insideBottom', offset: -5 }}
            tickFormatter={(tick) => new Date(tick * 1000).toLocaleTimeString()}
          />
          <YAxis label={{ value: yLabel, angle: -90, position: 'insideLeft' }} />
          <Tooltip
            labelFormatter={(label) => new Date((label as number) * 1000).toLocaleString()}
          />
          <Legend />
          {series.map((s, i) => (
            <Line
              key={i}
              type="monotone"
              dataKey={s.label}
              stroke={COLORS[i % COLORS.length]}
              dot={false}
              strokeWidth={2}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Transform series array to Recharts data format
 */
function transformToRechartsFormat(
  series: Array<{ label: string; points: [number, number][] }>
) {
  // Collect all unique timestamps
  const timestampSet = new Set<number>();
  for (const s of series) {
    for (const [t] of s.points) {
      timestampSet.add(t);
    }
  }

  const timestamps = Array.from(timestampSet).sort((a, b) => a - b);

  // Build data array
  return timestamps.map((time) => {
    const row: any = { time };

    for (const s of series) {
      // Find value at this timestamp
      const point = s.points.find(([t]) => t === time);
      row[s.label] = point ? point[1] : null;
    }

    return row;
  });
}
