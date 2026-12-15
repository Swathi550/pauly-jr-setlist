export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-[#12100C]/75 px-6 py-16 text-center text-[#FAF6EA] backdrop-blur-md">
      <h2 className="text-xl font-semibold text-[#FAF6EA]">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[#B8B09C]">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}
