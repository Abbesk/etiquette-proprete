import React from "react";
import Modal from "./Modal";

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirmer",
  cancelText = "Annuler",
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  return (
    <Modal onClose={onCancel}>
      <div className="space-y-4">
        <div className="text-2xl font-extrabold text-[#790022]">{title}</div>
        <div className="text-gray-700">{message}</div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            onClick={onCancel}
            className="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-3 rounded-xl bg-[#790022] hover:bg-[#9b0034] text-white font-semibold cursor-pointer"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}