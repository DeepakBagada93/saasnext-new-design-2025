import { cn } from "@/lib/utils";
import { Link } from '@inertiajs/react';
import Image from '@/Components/site/Image';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <Image 
        src="/saaasnext-logo.png" 
        alt="SaaSNext Logo" 
        width={132} 
        height={34} 
        priority
      />
    </Link>
  );
}
