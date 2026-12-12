
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import "../../styles/admin/AdminModal.css";
type AdminModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "small" | "medium" | "large";
};

function AdminModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "medium",
}: AdminModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      className="admin-modal__overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className={`admin-modal admin-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        aria-describedby={
          description ? "admin-modal-description" : undefined
        }
      >
        <header className="admin-modal__header">
          <div className="admin-modal__heading">
            <h2 id="admin-modal-title">{title}</h2>

            {description && (
              <p id="admin-modal-description">{description}</p>
            )}
          </div>

          <button
            type="button"
            className="admin-modal__close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </header>

        <div className="admin-modal__body">
          {children}
        </div>
      </section>
    </div>,
    document.body
  );
}

export default AdminModal;
