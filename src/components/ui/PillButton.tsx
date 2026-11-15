import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Every button and call-to-action in the design is a full-radius pill in
// one of four fills. Rendered as a <button> or, with `href`, a <Link>.
export type ButtonTone = "brand" | "lime" | "white" | "ghost";

const TONES: Record<ButtonTone, string> = {
  brand: "bg-brand text-white hover:bg-brand-hover",
  lime: "bg-accent text-accent-ink hover:bg-accent-hover",
  white: "border border-line-strong bg-white text-brand hover:bg-surface",
  ghost: "text-muted-strong hover:text-ink",
};

const SIZES = {
  sm: "h-10 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
} as const;

type BaseProps = {
  children: ReactNode;
  tone?: ButtonTone;
  size?: keyof typeof SIZES;
  className?: string;
};

function classesFor({ tone = "brand", size = "md", className = "" }: BaseProps) {
  return `inline-flex items-center justify-center gap-2 rounded-full font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${TONES[tone]} ${SIZES[size]} ${className}`;
}

export function PillButton({
  children,
  tone,
  size,
  className,
  ...rest
}: BaseProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button className={classesFor({ children, tone, size, className })} {...rest}>
      {children}
    </button>
  );
}

export function PillLink({
  children,
  tone,
  size,
  className,
  ...rest
}: BaseProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link className={classesFor({ children, tone, size, className })} {...rest}>
      {children}
    </Link>
  );
}
