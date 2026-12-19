import { initials } from '@/lib/utils';

interface CandidateCardProps {
  fullName: string;
  department?: string;
  level?: string;
  campaignSlogan?: string;
  imageUrl?: string;
  onViewProfile?: () => void;
  footer?: React.ReactNode;
}

export function CandidateCard({
  fullName,
  department,
  level,
  campaignSlogan,
  imageUrl,
  onViewProfile,
  footer,
}: CandidateCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-charcoal-200 bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-elevated">
      <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-green-50">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={fullName}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            loading="lazy"
          />
        ) : (
          <>
            <div className="hatch absolute inset-0" aria-hidden="true" />
            <span className="display absolute bottom-3 left-4 text-7xl text-green-700" aria-hidden="true">
              {initials(fullName)}
            </span>
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h4 className="text-lg font-semibold leading-snug text-charcoal-900">{fullName}</h4>
        <p className="mb-4 mt-1 text-sm text-charcoal-500">
          {[department, level].filter(Boolean).join(', ')}
        </p>
        {campaignSlogan && (
          <p className="-mt-2 mb-5 text-sm italic text-ink-600">“{campaignSlogan}”</p>
        )}
        {onViewProfile && (
          <button onClick={onViewProfile} className="btn-secondary mt-auto w-full">
            Read manifesto
          </button>
        )}
        {footer}
      </div>
    </article>
  );
}
