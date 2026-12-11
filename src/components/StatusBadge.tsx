export function StatusBadge({ value }: { value: string }) {
  const v = value.toUpperCase();
  let cls = 'border-[#101116]/18 bg-[#101116]/6 text-[#1F2937]';

  if (['OPEN', 'SELECTED', 'CONFIRMED', 'COMPLETED', 'PRESENT', 'ACTIVE', 'APPROVED'].includes(v)) {
    cls = 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700';
  } else if (['CLOSED', 'REJECTED', 'CANCELLED', 'ABSENT', 'OVERDUE', 'URGENT'].includes(v)) {
    cls = 'border-[#B83B3B]/45 bg-[#922E32]/15 text-[#922E32]';
  } else if (['COLLEGE'].includes(v)) {
    cls = 'border-[#922E32]/30 bg-[#922E32] text-white';
  } else if (['SHORTLISTED', 'IN PROGRESS', 'HIGH', 'ONGOING', 'WAITLISTED'].includes(v)) {
    cls = 'border-amber-500/40 bg-amber-500/12 text-amber-700';
  } else if (['SUBMITTED', 'REGISTERED', 'UNDER REVIEW', 'PENDING', 'EXCUSED', 'UPCOMING', 'MEDIUM'].includes(v)) {
    cls = 'border-slate-400/40 bg-slate-500/10 text-slate-700';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase ${cls}`}
    >
      {value}
    </span>
  );
}

export function DarkStatusBadge({ value }: { value: string }) {
  const v = value.toUpperCase();
  let cls = 'border-white/15 bg-white/8 text-[#D1D5DB]';
  let dot = 'bg-[#9CA3AF]';

  if (['OPEN', 'SELECTED', 'CONFIRMED', 'COMPLETED', 'PRESENT', 'ACTIVE', 'APPROVED'].includes(v)) {
    cls = 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300';
    dot = 'bg-emerald-400';
  } else if (['CLOSED', 'REJECTED', 'CANCELLED', 'ABSENT', 'OVERDUE', 'URGENT'].includes(v)) {
    cls = 'border-[#B83B3B]/55 bg-[#922E32]/25 text-[#FCA5A5]';
    dot = 'bg-[#B83B3B]';
  } else if (['SHORTLISTED', 'IN PROGRESS', 'HIGH', 'ONGOING', 'WAITLISTED'].includes(v)) {
    cls = 'border-amber-400/40 bg-amber-500/15 text-amber-200';
    dot = 'bg-amber-300';
  } else if (['SUBMITTED', 'REGISTERED', 'UNDER REVIEW', 'PENDING', 'EXCUSED', 'UPCOMING', 'MEDIUM'].includes(v)) {
    cls = 'border-sky-400/30 bg-sky-500/12 text-sky-200';
    dot = 'bg-sky-300';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {value}
    </span>
  );
}
