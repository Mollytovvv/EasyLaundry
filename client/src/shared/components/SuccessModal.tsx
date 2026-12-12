

import type { ReactNode } from "react";
import { Check } from "lucide-react";

import AnimatedModal from "../motion/AnimatedModal";
import Button from "./Button";

import "../../styles/shared/SuccessModal.css";

interface SuccessModalProps {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  buttonText?: string;
  onAction?: () => void;
  details?: ReactNode;
}

function SuccessModal({
  open,
  title,
  description,
  onClose,
  buttonText = "Continue",
  onAction,
  details,
}: SuccessModalProps) {
  const handleAction = () => {
    onAction?.();
    onClose();
  };

  return (
    <AnimatedModal
      open={open}
      onClose={onClose}
      title={title}
    >
      <div className="success-modal">
        <div className="success-modal__icon-wrapper">
          <div className="success-modal__icon">
            <Check size={34} strokeWidth={3} />
          </div>
        </div>

        <div className="success-modal__content">
          <h2 className="success-modal__title">
            {title}
          </h2>

          <p className="success-modal__description">
            {description}
          </p>
        </div>

        {details && (
          <div className="success-modal__details">
            {details}
          </div>
        )}

        <div className="success-modal__actions">
          <Button
            fullWidth
            onClick={handleAction}
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </AnimatedModal>
  );
}

export default SuccessModal;