import { Card, CardHeader } from '@/components/Card';
import { chartColors } from '@/lib/chartTheme';
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface BarChartProps {
  title: string;
  subtitle?: string;
  data: { name: string; value: number }[];
}

export function BarChartCard({ title, subtitle, data }: BarChartProps) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div
        className="h-56 w-full"
        role="img"
        aria-label={`${title} bar chart with ${data.length} data points`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={chartColors.muted} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: chartColors.ink, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: chartColors.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: `1px solid ${chartColors.muted}`,
                fontSize: 13,
              }}
            />
            <Bar dataKey="value" fill={chartColors.primary} radius={[6, 6, 0, 0]} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
