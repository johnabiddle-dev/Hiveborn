import { communityGivingMessage } from '@/lib/community-giving';

/** Shared proceeds note. Renders nothing when COMMUNITY_GIVING_ENABLED is false. */
export function CommunityGivingNote({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const message = communityGivingMessage();
  if (!message) return null;
  return (
    <p className={`${compact ? 'text-xs' : 'text-sm'} leading-relaxed text-[var(--hb-evergreen)] ${className}`}>
      {message}
    </p>
  );
}
