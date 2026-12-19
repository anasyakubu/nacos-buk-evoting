import { COMMITTEE, type CommitteeMember } from '@/data/committee';
import { Reveal } from './Reveal';
import { cn, initials } from '@/lib/utils';

export function CommitteeGrid({ limit, dense }: { limit?: number; dense?: boolean }) {
  const members = limit ? COMMITTEE.slice(0, limit) : COMMITTEE;
  return (
    <ul className={cn('grid gap-5 sm:grid-cols-2', dense ? 'lg:grid-cols-4' : 'lg:grid-cols-4')}>
      {members.map((m, i) => (
        <Reveal as="li" key={m.name} delay={(i % 4) * 90}>
          <MemberCard member={m} lead={i === 0} />
        </Reveal>
      ))}
    </ul>
  );
}

function MemberCard({ member, lead }: { member: CommitteeMember; lead?: boolean }) {
  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-charcoal-200 bg-white">
      <div
        className={cn(
          'relative aspect-[4/4.3] overflow-hidden',
          lead ? 'bg-green-700' : 'bg-green-50',
        )}
      >
        {member.photo ? (
          <img
            src={member.photo}
            alt={member.name}
            className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
            loading="lazy"
          />
        ) : (
          <>
            <div
              className={cn(
                'absolute inset-0 transition-transform duration-700 group-hover:scale-110',
                lead ? 'flag-stripes opacity-20' : 'hatch',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'display absolute bottom-3 left-4 text-[5.5rem] leading-none transition-transform duration-500 group-hover:-translate-y-1',
                lead ? 'text-white' : 'text-green-700',
              )}
              aria-hidden="true"
            >
              {initials(member.name)}
            </span>
          </>
        )}
        <span
          className={cn(
            'absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold',
            lead ? 'bg-white text-green-800' : 'bg-white/90 text-charcoal-800',
          )}
        >
          {member.role}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold text-charcoal-900">{member.name}</h3>
        <p className="text-sm text-charcoal-500">
          {member.department}
          {member.level ? `, ${member.level}` : ''}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-charcoal-700">{member.duty}</p>
      </div>
    </article>
  );
}
