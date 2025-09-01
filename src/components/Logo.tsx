import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-6 w-6", props.className)}
      {...props}
    >
      <title>Wagos League Logo</title>
      <path d="M3 3L9 15L12 9L15 15L21 3" />
      <path d="M9 15L7 21" />
      <path d="M15 15L17 21" />
    </svg>
  );
}
