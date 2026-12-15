import { Pencil, Trash2 } from 'lucide-react'
import { IconButton } from './Button'
import { formatTime } from '../../utils/time'

/** One line of a schedule: time, primary text, secondary text, optional tag/badges, and row actions. */
export default function ScheduleRow({
  time,
  title,
  subtitle,
  tag,
  badges = [],
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}) {
  return (
    <li className="grid grid-cols-[4.75rem_1fr_auto] items-start gap-x-4 border-b border-white/10 py-5 last:border-b-0 sm:grid-cols-[6.5rem_1fr_auto] sm:gap-x-6">
      <time className="time pt-0.5 font-serif text-lg font-medium text-[#FFD50D] sm:text-xl">{formatTime(time)}</time>
      <div className="min-w-0">
        <p className="break-words font-semibold text-[#FAF6EA]">{title}</p>
        {subtitle && <p className="mt-0.5 break-words text-sm text-[#B8B09C]">{subtitle}</p>}
        {badges.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {badges.map((badge) => (
              <span
                key={badge}
                className="inline-block rounded border border-[#FFD50D]/35 bg-[#FFD50D]/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#FFD50D]"
              >
                {badge}
              </span>
            ))}
          </div>
        ) : (
          tag && <p className="mt-1.5 text-xs font-medium text-[#FFD50D]">{tag}</p>
        )}
      </div>
      <div className="-mr-2 flex">
        <IconButton icon={Pencil} label={editLabel} onClick={onEdit} />
        <IconButton icon={Trash2} label={deleteLabel} tone="danger" onClick={onDelete} />
      </div>
    </li>
  )
}
