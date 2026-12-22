export default function StatCard({ label, value, icon: Icon, color = 'blue', sub }) {
  const colorMap = {
    blue:   { bg: 'bg-[#EFF6FF]', text: 'text-[#2563EB]', border: 'border-[#BFDBFE]' },
    cyan:   { bg: 'bg-[#ECFEFF]', text: 'text-[#06B6D4]', border: 'border-[#A5F3FC]' },
    green:  { bg: 'bg-[#ECFDF5]', text: 'text-[#10B981]', border: 'border-[#A7F3D0]' },
    amber:  { bg: 'bg-[#FFFBEB]', text: 'text-[#F59E0B]', border: 'border-[#FDE68A]' },
    red:    { bg: 'bg-[#FEF2F2]', text: 'text-[#EF4444]', border: 'border-[#FECACA]' },
    purple: { bg: 'bg-[#F5F3FF]', text: 'text-[#7C3AED]', border: 'border-[#DDD6FE]' },
  }
  const c = colorMap[color] ?? colorMap.blue

  return (
    <div className="card card-hover p-5 flex items-start gap-4">
      {Icon && (
        <div className={`p-3 rounded-xl ${c.bg} border ${c.border} flex-shrink-0`}>
          <Icon size={22} className={c.text} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">{label}</p>
        <p className="text-2xl font-bold text-[#0F172A] leading-none">
          {value ?? <span className="text-[#94A3B8] text-base">—</span>}
        </p>
        {sub && <p className="text-xs text-[#475569] mt-1.5">{sub}</p>}
      </div>
    </div>
  )
}
