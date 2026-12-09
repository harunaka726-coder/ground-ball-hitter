"use client";

import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDeviceLevel } from "@/hooks/useDeviceLevel";
import { useSpecimens } from "@/hooks/useSpecimens";
import { extractPaletteFromDataUrl } from "@/lib/colors";
import { useI18n } from "@/lib/i18n";
import { captureVideoFrameSquare, cropSquareAndStripExif } from "@/lib/image";
import { MAX_UPLOAD_BYTES, OUTPUT_SQUARE_PX } from "@/lib/limits";
import type { CaptureDraft, ColorPalette, TextureTag } from "@/lib/types";
import { TEXTURE_TAGS } from "@/lib/types";
import { DatePickerField } from "./DatePickerField";
import { LevelIndicator } from "./LevelIndicator";

interface CaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (draft: CaptureDraft) => Promise<{ id: string }>;
}

type Step = "camera" | "meta" | "saving";

export function CaptureModal({ open, onClose, onCapture }: CaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const router = useRouter();
  const { t, textureLabel } = useI18n();
  const { canPostToday } = useSpecimens();

  const [step, setStep] = useState<Step>("camera");
  const [skipLevel, setSkipLevel] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [palette, setPalette] = useState<ColorPalette | null>(null);
  const [texture, setTexture] = useState<TextureTag>("その他");
  const [location, setLocation] = useState("");
  const [memo, setMemo] = useState("");
  const [capturedDate, setCapturedDate] = useState("");
  const [capturedTime, setCapturedTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const level = useDeviceLevel(open && step === "camera" && !skipLevel);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 1280 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError("Camera unavailable");
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setStep("camera");
      setPreview(null);
      setPalette(null);
      setSkipLevel(false);
      setTexture("その他");
      setLocation("");
      setMemo("");
      setCapturedDate("");
      setCapturedTime("");
      setBusy(false);
      setCameraError(null);
      setSaveError(null);
      return;
    }
    void startCamera();
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  const needsLevelGate =
    level.supported &&
    level.receiving &&
    level.permission !== "denied";
  const canShoot = skipLevel || !needsLevelGate || level.isLevel;

  const prepareImage = async (dataUrl: string) => {
    setBusy(true);
    try {
      const cropped = dataUrl.startsWith("data:")
        ? await cropSquareAndStripExif(dataUrl)
        : dataUrl;
      const extracted = await extractPaletteFromDataUrl(cropped);
      setPreview(cropped);
      setPalette(extracted);
      setStep("meta");
      stopCamera();
    } finally {
      setBusy(false);
    }
  };

  const handleShutter = async () => {
    if (!canShoot || busy) return;
    if (!canPostToday) {
      setCameraError(t("dailyLimitReached"));
      return;
    }
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError("Not ready");
      return;
    }
    await prepareImage(captureVideoFrameSquare(video, OUTPUT_SQUARE_PX));
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (!canPostToday) {
      setCameraError(t("dailyLimitReached"));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setCameraError(t("fileTooLarge"));
      return;
    }
    // Album / file pick: no level gate
    setSkipLevel(true);
    setBusy(true);
    try {
      const cropped = await cropSquareAndStripExif(file, OUTPUT_SQUARE_PX);
      const extracted = await extractPaletteFromDataUrl(cropped);
      setPreview(cropped);
      setPalette(extracted);
      setStep("meta");
      stopCamera();
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!preview || !palette) return;
    setSaveError(null);
    setStep("saving");
    let collectedAt = new Date().toISOString();
    if (capturedDate) {
      const time = capturedTime || "12:00";
      const local = new Date(`${capturedDate}T${time}`);
      if (!Number.isNaN(local.getTime())) collectedAt = local.toISOString();
    }
    try {
      const created = await onCapture({
        imageDataUrl: preview,
        texture,
        palette,
        location,
        memo,
        collectedAt,
      });
      onClose();
      router.push(`/p/${created.id}`);
    } catch (err) {
      console.error("Failed to save post", err);
      const detail =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "";
      if (detail.includes("DAILY_POST_LIMIT_REACHED")) {
        setSaveError(t("dailyLimitReached"));
      } else {
        setSaveError(detail ? `${t("saveFailed")} (${detail})` : t("saveFailed"));
      }
      setStep("meta");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <header className="flex items-center justify-between px-2 py-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
          aria-label={t("back")}
        >
          <X size={22} />
        </button>
        {level.permission === "prompt" && !skipLevel && step === "camera" && (
          <button
            type="button"
            onClick={() => void level.requestPermission()}
            className="rounded-full bg-white/15 px-3 py-1.5 text-xs"
          >
            {t("gyro")}
          </button>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
          aria-label={t("filePick")}
          title={t("filePick")}
        >
          <ImagePlus size={20} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
        />
      </header>

      {step === "camera" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            <LevelIndicator
              isLevel={level.isLevel}
              tiltX={level.tiltX}
              tiltY={level.tiltY}
              supported={level.supported}
              skipMode={skipLevel}
            />
            {busy && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
                <Loader2 className="animate-spin" size={28} />
              </div>
            )}
          </div>

          <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-end gap-3 px-5 pb-10">
            {cameraError && (
              <p className="text-xs text-amber-200">{cameraError}</p>
            )}
            <button
              type="button"
              disabled={!canShoot || busy}
              onClick={() => void handleShutter()}
              className={`flex h-[72px] w-[72px] items-center justify-center rounded-full border-[3px] transition ${
                canShoot && !busy
                  ? "border-white bg-white text-[var(--md-primary)]"
                  : "border-white/25 text-white/25"
              }`}
              aria-label={t("shutter")}
            >
              <Camera size={26} />
            </button>
          </div>
        </div>
      )}

      {(step === "meta" || step === "saving") && preview && palette && (
        <div className="flex min-h-0 flex-1 flex-col bg-white text-[var(--md-on-surface)]">
          <div className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 pb-8">
            <div className="aspect-square overflow-hidden rounded-3xl bg-[var(--md-surface-container)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="" className="h-full w-full object-cover" />
            </div>

            <div className="mt-4 flex gap-2">
              {[palette.dominant, palette.accent].map((hex, i) => (
                <div
                  key={hex + i}
                  className="flex flex-1 items-center gap-2 rounded-2xl bg-[var(--md-surface-container)] px-3 py-2"
                >
                  <span
                    className="h-8 w-8 shrink-0 rounded-xl"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="font-mono text-[12px]">{hex}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TEXTURE_TAGS.map((tag) => {
                const active = texture === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTexture(tag)}
                    className={`rounded-full px-3 py-2.5 text-left text-xs transition ${
                      active
                        ? "bg-[var(--md-primary)] text-white"
                        : "bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]"
                    }`}
                  >
                    {textureLabel(tag)}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="block">
                <span className="mb-1.5 block text-xs text-[var(--md-on-surface-variant)]">
                  {t("date")} ({t("optional")})
                </span>
                <DatePickerField
                  value={capturedDate}
                  onChange={setCapturedDate}
                  placeholder={t("datePlaceholder")}
                />
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs text-[var(--md-on-surface-variant)]">
                  {t("time")} ({t("optional")})
                </span>
                <div className="relative">
                  <input
                    type="time"
                    value={capturedTime}
                    onChange={(e) => setCapturedTime(e.target.value)}
                    className={`w-full rounded-2xl bg-[var(--md-surface-container)] px-3 py-3 text-sm outline-none ring-[var(--md-primary)] focus:ring-2 ${
                      capturedTime ? "" : "date-empty"
                    }`}
                  />
                  {!capturedTime && (
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-[var(--md-on-surface-variant)]/70">
                      {t("timePlaceholder")}
                    </span>
                  )}
                </div>
              </label>
            </div>

            <label className="mt-3 block">
              <span className="mb-1.5 block text-xs text-[var(--md-on-surface-variant)]">
                {t("location")} ({t("optional")})
              </span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-2xl bg-[var(--md-surface-container)] px-3 py-3 text-sm outline-none ring-[var(--md-primary)] focus:ring-2"
              />
            </label>

            <label className="mt-3 block">
              <span className="mb-1.5 block text-xs text-[var(--md-on-surface-variant)]">
                {t("memo")} ({t("optional")})
              </span>
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-2xl bg-[var(--md-surface-container)] px-3 py-3 text-sm outline-none ring-[var(--md-primary)] focus:ring-2"
              />
            </label>

            {saveError && (
              <p className="mt-4 text-center text-xs text-[#d93025]">
                {saveError}
              </p>
            )}

            <button
              type="button"
              disabled={step === "saving"}
              onClick={() => void handleSave()}
              className="mt-6 inline-flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--md-primary)] text-white transition hover:brightness-105 disabled:opacity-60"
              aria-label={t("post")}
              title={t("post")}
            >
              {step === "saving" ? (
                <Loader2 size={22} className="animate-spin" />
              ) : (
                <Check size={24} />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
