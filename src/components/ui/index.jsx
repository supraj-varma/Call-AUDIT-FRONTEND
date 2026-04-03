import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const Button = React.forwardRef(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants = {
      primary:
        "bg-primary text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/20",
      secondary:
        "bg-card border border-border text-foreground hover:bg-muted/50",
      ghost:
        "bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground",
      outline:
        "bg-transparent border border-border text-foreground hover:bg-muted/50",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-11 px-6 text-sm sm:text-base",
      lg: "h-14 px-8 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);

const Input = React.forwardRef(
  ({ className, label, error, icon: Icon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2 w-full">
        {label && (
          <label className="text-sm font-medium text-muted-foreground px-1">
            {label}
          </label>
        )}
        <div className="flex items-center gap-3 bg-muted/20 border border-border rounded-xl px-4 h-12 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 overflow-hidden">
          {Icon && <Icon className="w-5 h-5 text-muted-foreground" />}
          <input
            ref={ref}
            className={cn(
              "flex-1 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground/60 font-medium",
              className,
            )}
            {...props}
          />
        </div>
        {error && <span className="text-xs text-destructive px-1">{error}</span>}
      </div>
    );
  },
);

export { Button, Input, cn };
