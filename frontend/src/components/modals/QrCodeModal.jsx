import React from "react";
import { QRCodeCanvas } from "qrcode.react";
import Modal from "../Utils/Modal";

export default function QrCodeModal({ isOpen, onClose, title, value, subtitle }) {
  if (!isOpen) return null;

  return (
    <Modal onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-2xl font-extrabold text-[#790022]">{title}</div>
            {subtitle ? <div className="text-gray-700 mt-1">{subtitle}</div> : null}
          </div>
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer"
          >
            x
          </button>
        </div>

        <div className="rounded-2xl border bg-white p-6 flex flex-col items-center gap-3">
          <QRCodeCanvas value={value || ""} size={220} />
          <div className="text-sm text-gray-700 font-semibold">{value}</div>
        </div>
      </div>
    </Modal>
  );
}