import React, { useEffect, useMemo, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import Modal from "../Utils/Modal";

export default function QrScannerModal({
  isOpen,
  onClose,
  onScan,
  title = "Scanner un code",
  helperText = "Autorise la caméra si demandé. Tu peux aussi fermer et saisir la référence manuellement."
}) {
  const [error, setError] = useState("");
  const startedRef = useRef(false);
  const regionId = useMemo(() => `qr-reader-${Math.random().toString(36).slice(2)}`, []);

  useEffect(() => {
    if (!isOpen) return;
    if (startedRef.current) return;
    startedRef.current = true;
    setError("");

    const scanner = new Html5QrcodeScanner(
      regionId,
      { fps: 10, qrbox: 260, rememberLastUsedCamera: true },
      false
    );

    scanner.render(
      (decodedText) => {
        onScan?.(decodedText);
        scanner.clear().catch(() => {});
        onClose?.();
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
      startedRef.current = false;
    };
  }, [isOpen, onClose, onScan, regionId]);

  if (!isOpen) return null;

  return (
    <Modal onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#790022]">{title}</h2>
        </div>
        <div className="rounded-xl border bg-white p-3">
          <div id={regionId} />
        </div>
        {error ? <div className="text-sm text-red-600">{error}</div> : null}
        <div className="text-sm text-gray-600">
          {helperText}
        </div>
      </div>
    </Modal>
  );
}