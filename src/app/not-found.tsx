import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="shell flex min-h-hero flex-col items-start justify-center gap-8 py-24">
      <Logo />
      <h1 className="display text-[clamp(4rem,18vw,10rem)]">
        Out of <span className="text-ember">bounds.</span>
      </h1>
      <p className="max-w-md text-lg text-mist">The page you&rsquo;re looking for doesn&rsquo;t exist. Let&rsquo;s get you back on court.</p>
      <Link href="/" className={buttonClass("primary")}>
        Back to the arena
      </Link>
    </main>
  );
}
