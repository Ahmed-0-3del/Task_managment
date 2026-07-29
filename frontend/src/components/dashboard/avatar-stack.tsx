import type { User } from "@/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({
  user,
  className,
}: {
  user: Pick<User, "name" | "avatarColor">;
  className?: string;
}) {
  return (
    <span
      title={user.name}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-card",
        className
      )}
      style={{ backgroundColor: user.avatarColor }}
    >
      {initials(user.name)}
    </span>
  );
}

export function AvatarStack({
  users,
  max = 4,
}: {
  users: Pick<User, "id" | "name" | "avatarColor">[];
  max?: number;
}) {
  const visible = users.slice(0, max);
  const overflow = users.length - visible.length;

  if (users.length === 0) {
    return <span className="text-xs text-muted-foreground">Unassigned</span>;
  }

  return (
    <div className="flex -space-x-2">
      {visible.map((u) => (
        <UserAvatar key={u.id} user={u} />
      ))}
      {overflow > 0 && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground ring-2 ring-card">
          +{overflow}
        </span>
      )}
    </div>
  );
}
