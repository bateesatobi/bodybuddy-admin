import { Card, CardHeader } from '@/components/Card';
import { chartColors } from '@/lib/chartTheme';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface DonutChartProps {
  title: string;
  subtitle?: string;
  data: { name: string; value: number }[];
}

export function DonutChartCard({ title, subtitle, data }: DonutChartProps) {
  const summary = data.map((d) => `${d.name}: ${d.value}`).join(', ');
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div
        className="h-56 w-full"
        role="img"
        aria-label={`${title} donut chart${summary ? ` — ${summary}` : ''}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={2}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={chartColors.segments[index % chartColors.segments.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 flex flex-wrap gap-3 text-xs text-text-muted">
        {data.map((d, i) => (
          <li key={d.name} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: chartColors.segments[i % chartColors.segments.length] }}
              aria-hidden
            />
            {d.name} ({d.value})
          </li>
        ))}
      </ul>
    </Card>
  );
}
