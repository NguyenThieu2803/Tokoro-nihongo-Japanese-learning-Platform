import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Revenue } from "../../../apis/dashboardApis";

type RevenueChartProps = {
  data?: Revenue | null;
};

export function RevenueChart({ data }: RevenueChartProps) {
  // Use API data if available, otherwise use mock data
  const chartData = data || [];

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 10, left: 25, bottom: 10 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#f0f0f0"
        />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <YAxis
          className="pl-4"
          tickFormatter={(value) => `${value / 1000000}M`}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
        />
        <Tooltip
          formatter={(value: number) => [
            `${value.toLocaleString()} VND`,
            "Revenue",
          ]}
          labelFormatter={(label) => `Month: ${label}`}
        />
        <Bar
          dataKey="revenue"
          fill="#3b82f6"
          radius={[4, 4, 0, 0]}
          barSize={30}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
