"use client"

import * as React from "react"
import type { ToastActionElement, ToastProps } from "@radix-ui/react-toast"

import { useToast as useRadixToast } from "@radix-ui/react-toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
  promise?: Promise<any>
  dismissible?: boolean
  invert?: boolean
}

function useToast() {
  const { toast: radixToast, dismiss: radixDismiss } = useRadixToast()
  const [toasts, setToasts] = React.useState<ToasterToast[]>([])

  const toast = React.useCallback(
    ({
      id,
      title,
      description,
      action,
      promise,
      dismissible = true,
      invert = false,
      ...props
    }: ToastProps & {
      id?: string
      title?: React.ReactNode
      description?: React.ReactNode
      action?: ToastActionElement
      promise?: Promise<any>
      dismissible?: boolean
      invert?: boolean
    }) => {
      const toastId = id ?? Math.random().toString(36).substring(2, 9)

      const dismiss = () => radixDismiss(toastId)

      const update = (props: ToastProps) => {
        setToasts((toasts) =>
          toasts.map((t) => (t.id === toastId ? { ...t, ...props } : t))
        )
      }

      const promiseRef = React.useRef<{ resolve: () => void; reject: () => void }>(
        {} as any
      )

      React.useEffect(() => {
        if (promise) {
          promise.then(
            () => {
              update({ open: false })
              setTimeout(() => dismiss(), TOAST_REMOVE_DELAY)
            },
            () => {
              update({ open: false })
              setTimeout(() => dismiss(), TOAST_REMOVE_DELAY)
            }
          )
        }
      }, [promise, dismiss, update])

      setToasts((toasts) => {
        if (toasts.length >= TOAST_LIMIT) {
          const [first, ...rest] = toasts
          radixDismiss(first.id)
          setTimeout(() => {
            dismiss()
          }, TOAST_REMOVE_DELAY)
          return [...rest, { id: toastId, title, description, action, dismissible, invert, promise: promiseRef.current.promise, ...props }]
        } else {
          return [...toasts, { id: toastId, title, description, action, dismissible, invert, promise: promiseRef.current.promise, ...props }]
        }
      })

      return {
        id: toastId,
        dismiss,
        update,
        promise: {
          resolve: () => {
            update({ open: false })
            setTimeout(() => dismiss(), TOAST_REMOVE_DELAY)
          },
          reject: () => {
            update({ open: false })
            setTimeout(() => dismiss(), TOAST_REMOVE_DELAY)
          },
        },
      }
    },
    [radixToast, radixDismiss]
  )

  const dismiss = React.useCallback(
    (id?: string) => {
      if (!id) {
        return
      }
      radixDismiss(id)
      setToasts((toasts) => toasts.filter((t) => t.id !== id))
    },
    [radixDismiss]
  )

  return {
    toast,
    dismiss,
    toasts,
  }
}

export { useToast }

export type { ToasterToast }
