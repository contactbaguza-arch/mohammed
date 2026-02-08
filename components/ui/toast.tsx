"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import { cn } from "@/lib/utils";

export const ToastProvider = ToastPrimitive.Provider;
export const ToastViewport = ToastPrimitive.Viewport;

export function Toast({ className, ...props }: ToastPrimitive.ToastProps) {
  return (
    <ToastPrimitive.Root
      className={cn(
        "rounded-lg border border-slate-200 bg-white p-4 shadow-lg",
        className
      )}
      {...props}
    />
  );
}

export function ToastTitle({ className, ...props }: ToastPrimitive.ToastTitleProps) {
  return <ToastPrimitive.Title className={cn("text-sm font-semibold", className)} {...props} />;
}

export function ToastDescription({ className, ...props }: ToastPrimitive.ToastDescriptionProps) {
  return (
    <ToastPrimitive.Description className={cn("text-sm text-slate-600", className)} {...props} />
  );
}
