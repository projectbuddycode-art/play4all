import { site } from "@/config/site";
import { Facebook, Instagram, YouTube } from "./icons";
import { PlaceholderHint } from "./PlaceholderHint";

const NETWORKS = [
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "youtube", label: "YouTube", Icon: YouTube },
] as const;

export function SocialLinks({ className = "" }: { className?: string }) {
  const links = NETWORKS.filter((n) => site.social[n.key]);
  if (!links.length) return <PlaceholderHint>Add social media links</PlaceholderHint>;
  return (
    <ul className={`flex items-center gap-2 ${className}`}>
      {links.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={site.social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${site.name} on ${label}`}
            className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-ember hover:text-ember"
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}
