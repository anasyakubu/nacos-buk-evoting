import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Building2, GraduationCap, ScrollText, User, Info } from 'lucide-react';
import { publicApi, qk } from '@/services/queries';
import { FullPageSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { initials, positionId } from '@/lib/utils';

export function CandidateProfilePage() {
  const { slug = '', candidateId = '' } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: qk.publicElection(slug),
    queryFn: () => publicApi.getElection(slug),
    enabled: !!slug,
  });

  if (isLoading) return <FullPageSpinner />;

  const candidate = data?.candidates.find((c) => c.id === candidateId);
  const position = data?.positions.find(
    (p) => candidate && p.id === positionId(candidate.positionId),
  );

  if (!candidate || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Info}
          title="Candidate not found"
          description="This candidate profile is unavailable."
          action={
            <Link to={`/elections/${slug}`} className="btn-secondary">
              Back to election
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Link
        to={`/elections/${slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 hover:text-charcoal-800"
      >
        <ArrowLeft size={16} /> {data.election.title}
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[300px_1fr]">
        <div>
          <div className="fade-up aspect-[4/4.4] overflow-hidden rounded-3xl border border-charcoal-200 bg-green-50">
            {candidate.imageUrl ? (
              <img src={candidate.imageUrl} alt={candidate.fullName} className="h-full w-full object-cover" />
            ) : (
              <div className="hatch flex h-full w-full items-end p-5">
                <span className="display text-8xl text-green-700">
                  {initials(candidate.fullName)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h1 className="display fade-up text-5xl text-charcoal-900">{candidate.fullName}</h1>
          {position && (
            <p className="mt-1 text-base font-medium text-green-700">Running for {position.title}</p>
          )}
          {candidate.campaignSlogan && (
            <p className="mt-3 text-xl italic text-ink-600">“{candidate.campaignSlogan}”</p>
          )}

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal-600">
            {candidate.department && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={16} className="text-charcoal-400" /> {candidate.department}
              </span>
            )}
            {candidate.level && (
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap size={16} className="text-charcoal-400" /> {candidate.level}
              </span>
            )}
          </div>

          {candidate.bio && (
            <section className="mt-10">
              <h2 className="display-md flex items-center gap-2 border-b-2 border-charcoal-900 pb-2 text-xl text-charcoal-900">
                <User size={18} /> About
              </h2>
              <p className="mt-2 whitespace-pre-line text-charcoal-600">{candidate.bio}</p>
            </section>
          )}

          {candidate.manifesto && (
            <section className="mt-10">
              <h2 className="display-md flex items-center gap-2 border-b-2 border-charcoal-900 pb-2 text-xl text-charcoal-900">
                <ScrollText size={18} /> Manifesto
              </h2>
              <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-charcoal-700">
                {candidate.manifesto}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
