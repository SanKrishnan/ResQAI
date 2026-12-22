import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'

const COLORS = {
  available: '#10B981',
  busy: '#F97316',
  unavailable: '#94A3B8',
}

export default function VolunteerStatusChart({ data = [] }) {
  const chartData = data.filter(
    (item) => Number(item.value) > 0
  )

  return (
    <div className="w-full h-[280px] min-h-[280px]">
      {chartData.length === 0 ? (
        <div className="h-full flex items-center justify-center text-sm text-gray-500">
          No volunteer data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              outerRadius={90}
              innerRadius={48}
              paddingAngle={3}
            >
              {chartData.map((entry, index) => {
                const key = String(
                  entry.categoryKey ?? ''
                ).toLowerCase()

                return (
                  <Cell
                    key={`volunteer-${key}-${index}`}
                    fill={COLORS[key] || '#64748B'}
                    stroke="white"
                    strokeWidth={2}
                  />
                )
              })}
            </Pie>

            <Tooltip />
            <Legend verticalAlign="bottom" />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}