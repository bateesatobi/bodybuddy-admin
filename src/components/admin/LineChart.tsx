import { Card, CardHeader } from '@/components/Card';
import { chartColors } from '@/lib/chartTheme';
import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface LineChartProps {
  title: string;
  subtitle?: string;
  data: { name: string; trips: number }[];
}

export function LineChartCard({ title, subtitle, data }: LineChartProps) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div
        className="h-56 w-full"
        role="img"
        aria-label={`${title} line chart with ${data.length} data points`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
            <Line
              type="monotone"
              dataKey="trips"
              stroke={chartColors.route}
              strokeWidth={2.5}
              dot={{ r: 3, fill: chartColors.route }}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
