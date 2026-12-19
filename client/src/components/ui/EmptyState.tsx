import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="hatch flex flex-col items-center justify-center rounded-3xl border border-charcoal-200 bg-white px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white ring-1 ring-charcoal-200">
        <Icon size={24} className="text-green-700" strokeWidth={1.8} />
      </div>
      <h3 className="display-md mt-5 text-xl text-charcoal-900">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md leading-relaxed text-charcoal-600">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
