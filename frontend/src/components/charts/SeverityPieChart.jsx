import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

// Stable colours independent of the selected language.
const COLORS = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  moderate: '#F59E0B',
  low: '#10B981',
}

const DEFAULT_COLOR = '#94A3B8'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null

  const { name, value } = payload[0]

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-[#0F172A]">
        {name}
      </p>

      <p className="text-[#475569] mt-1">
        {value} events
      </p>
    </div>
  )
}

const renderLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  if (percent < 0.05) return null

  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5

  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text
      x={x}
      y={y}
      fill="#FFFFFF"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={700}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function SeverityPieChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-48 text-[#94A3B8] text-sm">
        No data
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>

        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          nameKey="name"
          labelLine={false}
          label={renderLabel}
          isAnimationActive={false}
        >

          {data.map((entry, index) => {
            // Use the original English category key for colour lookup.
            const stableKey = String(
              entry.categoryKey ?? entry.name
            ).toLowerCase()

            return (
              <Cell
                key={`severity-${stableKey}-${index}`}
                fill={COLORS[stableKey] ?? DEFAULT_COLOR}
                stroke="transparent"
              />
            )
          })}

        </Pie>

        <Tooltip content={<CustomTooltip />} />

        <Legend
          formatter={(value) => (
            <span
              style={{
                color: '#475569',
                fontSize: 12,
              }}
            >
              {value}
            </span>
          )}
        />

      </PieChart>
    </ResponsiveContainer>
  )
}