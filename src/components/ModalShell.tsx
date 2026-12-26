import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface ModalShellProps {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClassName?: string;
  align?: 'center' | 'bottom';
}

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

const ModalShell = ({
  labelledBy,
  onClose,
  children,
  maxWidthClassName = 'max-w-2xl',
  align = 'bottom',
}: ModalShellProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:p-6 ${
        align === 'bottom' ? 'items-end sm:items-center' : 'items-center'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`max-h-[92vh] w-full overflow-y-auto bg-white shadow-2xl ${
          align === 'bottom' ? 'rounded-t-3xl sm:rounded-3xl' : 'rounded-2xl'
        } ${maxWidthClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export default ModalShell;