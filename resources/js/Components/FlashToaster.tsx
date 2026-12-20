import { useCallback, useEffect, useRef, useState } from "react";
import { usePage } from "@inertiajs/react";
import { AnimatePresence } from "motion/react";
import { Toast, type ToastProps, type ToastVariant } from "@/Components/Toast";
import type { SharedPageProps } from "@/types/trust";

interface ActiveToast extends ToastProps {
  id: number;
}

const CUSTOM_TOAST_EVENT = "hanuman-dham:toast";

export function dispatchToast(options: Omit<ToastProps, "onClose">) {
  window.dispatchEvent(new CustomEvent(CUSTOM_TOAST_EVENT, { detail: options }));
}

export function FlashToaster() {
  const { props } = usePage<SharedPageProps>();
  const flash = props.flash;
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const nextIdRef = useRef(1);
  const lastFlashRef = useRef<SharedPageProps["flash"] | null>(null);

  const enqueue = useCallback((toast: Omit<ToastProps, "onClose">) => {
    const id = nextIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    if (!flash || lastFlashRef.current === flash) {
      return;
    }
    lastFlashRef.current = flash;

    const entries: Array<{ variant: ToastVariant; message?: string | null }> = [
      { variant: "success", message: flash.success },
      { variant: "error", message: flash.error },
      { variant: "warning", message: flash.warning },
      { variant: "info", message: flash.info },
    ];

    entries.forEach(({ variant, message }) => {
      if (message && message.trim() !== "") {
        enqueue({ variant, message, duration: 5000 });
      }
    });
  }, [flash, enqueue]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<Omit<ToastProps, "onClose">>).detail;
      if (detail?.message) {
        enqueue({ duration: 5000, ...detail });
      }
    };

    window.addEventListener(CUSTOM_TOAST_EVENT, handler);
    return () => window.removeEventListener(CUSTOM_TOAST_EVENT, handler);
  }, [enqueue]);

  return (
    <div
      className="fixed top-4 right-4 z-[80] w-[calc(100vw-2rem)] max-w-sm space-y-2.5 pointer-events-none print:hidden"
      aria-label="Notifications"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            title={toast.title}
            variant={toast.variant}
            duration={toast.duration}
            dismissible={toast.dismissible}
            bgClassName={toast.bgClassName}
            borderClassName={toast.borderClassName}
            textClassName={toast.textClassName}
            className={toast.className}
            onClose={() => dismiss(toast.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
