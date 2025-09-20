import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EnrollmentActivity } from "../../../apis/dashboardApis";

type EnrollmentActivityChartProps = {
  data?: EnrollmentActivity | null;
};

export function EnrollmentActivityChart({
  data,
}: EnrollmentActivityChartProps) {
  // Use API data if available, otherwise use mock data
  const chartData = data || [];

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart
        data={chartData}
        margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
      >
        <defs>
          <linearGradient id="colorNewEnrollments" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient
            id="colorCompletedEnrollments"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#f0f0f0"
        />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} tickMargin={10} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="completedEnrollments"
          stroke="#3b82f6"
          fillOpacity={1}
          fill="url(#colorCompletedEnrollments)"
          name="Completed Enrollments"
        />
        <Area
          type="monotone"
          dataKey="newEnrollments"
          stroke="#6366f1"
          fillOpacity={1}
          fill="url(#colorNewEnrollments)"
          name="New Enrollments"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
