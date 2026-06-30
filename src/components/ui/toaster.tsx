"use client"

import * as React from "react"
import { useToast } from "./use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@radix-ui/react-toast"

import { Button } from "./button"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, dismissible, invert, ...props }) => (
        <Toast
          key={id}
          {...props}
          className={cn(
            "group toast group-[.destructive]:bg-destructive group-[.destructive]:text-destructive-foreground relative ml-auto flex w-full max-w-[420px] items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 shadow-lg transition-all data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:translate-x-0 data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
            invert && "bg-invert text-invert-foreground"
          )}
        >
          <div className="grid gap-1">
            {title && <ToastTitle className="text-sm font-semibold [&+div]:text-xs">{title}</ToastTitle>}
            {description && <ToastDescription asChild><div className="text-sm opacity-90">{description}</div></ToastDescription>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
          {dismissible && (
            <ToastClose asChild className="-mx-2 -my-1.5 ml-auto h-8 w-8 rounded-md p-0 text-foreground hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring" />
          )}
        </Toast>
      ))}
      <ToastViewport className="[--viewport-padding:_var(--space-4)] fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 outline-none sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]" />
    </ToastProvider>
  )
}
