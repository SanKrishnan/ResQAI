export default function LoadingSpinner({ size = 'md', text = 'Loading…' }) {
  const dim = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }[size] ?? 'w-8 h-8'
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className={`${dim} animate-spin border-2 border-[#2563EB] border-t-transparent rounded-full`} />
      {text && <p className="text-sm font-medium text-[#475569]">{text}</p>}
    </div>
  )
}
