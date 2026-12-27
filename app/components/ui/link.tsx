"use client";

import * as React from "react";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import { cn } from "@/src/lib/utils";

export interface LinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    NextLinkProps {}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, ...props }, ref) => (
    <NextLink
      ref={ref}
      className={cn(
        "text-primary underline-offset-4 hover:underline transition-colors cursor-pointer",
        className
      )}
      {...props}
    />
  )
);
Link.displayName = "Link";

export { Link };
