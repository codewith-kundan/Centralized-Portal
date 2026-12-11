import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AccessDeniedProps {
  title?: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}

export function AccessDenied({
  title = 'Access Restricted',
  description,
  actionLabel = 'Return to Clubs Directory',
  actionTo = '/clubs',
}: AccessDeniedProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101116] px-6 text-center text-white">
      <div className="w-full max-w-lg border border-white/12 bg-[#161820] p-8 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#B83B3B]/50 bg-[#922E32]/20 text-[#FCA5A5]">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-[#B83B3B] uppercase">
          Role-Scoped Permission Guard
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">{description}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 bg-[#922E32] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{actionLabel}</span>
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 border border-white/20 px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:border-white"
          >
            Switch Demo Account
          </Link>
        </div>
      </div>
    </div>
  );
}
