import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-[#0F172A] mb-1 truncate max-w-[180px]">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.fill }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function HospitalCapacityChart({ data }) {
  if (!data?.length) return (
    <div className="flex items-center justify-center h-48 text-[#94A3B8] text-sm">No hospital data</div>
  )

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: '#94A3B8', fontSize: 10 }}
          angle={-30}
          textAnchor="end"
          interval={0}
          tickLine={false}
          axisLine={false}
        />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
        <Legend formatter={(v) => <span style={{ color: '#475569', fontSize: 11 }}>{v}</span>} />
        <Bar dataKey="Total"     fill="#BFDBFE" name="Total Beds"     radius={[3,3,0,0]} maxBarSize={30} />
        <Bar dataKey="Available" fill="#2563EB" name="Available Beds" radius={[3,3,0,0]} maxBarSize={30} />
        <Bar dataKey="ICU"       fill="#06B6D4" name="ICU Beds"       radius={[3,3,0,0]} maxBarSize={30} />
      </BarChart>
    </ResponsiveContainer>
  )
}
