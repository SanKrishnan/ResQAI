import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

// Fixed colour palette.
// Colours remain consistent when the language changes.
const CHART_COLORS = [
  '#2563EB',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#06B6D4',
  '#F97316',
  '#EC4899',
  '#64748B',
  '#84CC16',
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-[#0F172A]">
        {label}
      </p>

      <p className="text-[#2563EB] font-medium mt-1">
        {payload[0].value} events
      </p>
    </div>
  )
}

export default function DisasterTypeChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-48 text-[#94A3B8] text-sm">
        No data
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart
        data={data}
        margin={{
          top: 8,
          right: 8,
          left: -20,
          bottom: 40,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#E2E8F0"
          vertical={false}
        />

        <XAxis
          dataKey="name"
          tick={{
            fill: '#64748B',
            fontSize: 11,
          }}
          angle={-35}
          textAnchor="end"
          interval={0}
          tickLine={false}
          axisLine={false}
        />

        <YAxis
          tick={{
            fill: '#64748B',
            fontSize: 11,
          }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />

        <Tooltip
          content={<CustomTooltip />}
          cursor={{
            fill: 'rgba(37,99,235,0.05)',
          }}
        />

        <Bar
          dataKey="value"
          radius={[5, 5, 0, 0]}
          maxBarSize={40}
          isAnimationActive={false}
        >
          {data.map((entry, index) => (
            <Cell
              key={`disaster-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}