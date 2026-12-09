"use client";

import { useCallback, useEffect, useState } from "react";

export interface LevelState {
  beta: number | null;
  gamma: number | null;
  isLevel: boolean;
  supported: boolean;
  /** 実際に orientation イベントを受信したか */
  receiving: boolean;
  permission: "unknown" | "granted" | "denied" | "prompt";
  tiltX: number;
  tiltY: number;
}

const LEVEL_THRESHOLD = 8; // degrees

type OrientationPermission = {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export function useDeviceLevel(enabled: boolean) {
  const [state, setState] = useState<LevelState>({
    beta: null,
    gamma: null,
    isLevel: false,
    supported: false,
    receiving: false,
    permission: "unknown",
    tiltX: 0,
    tiltY: 0,
  });

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const beta = event.beta; // front-back (-180..180), 0 = flat horizontal
    const gamma = event.gamma; // left-right (-90..90)

    if (beta == null || gamma == null) {
      setState((prev) => ({
        ...prev,
        beta: null,
        gamma: null,
        isLevel: false,
        supported: true,
        receiving: true,
      }));
      return;
    }

    // 真下（水平）: beta ≈ 0, gamma ≈ 0
    // スマホを地面に向けて伏せた状態も beta ≈ ±180 付近になり得るため正規化
    let normalizedBeta = ((beta + 180) % 360) - 180;
    if (Math.abs(normalizedBeta) > 90) {
      // 裏向きに近い場合は 180 からの偏差を使う
      normalizedBeta = Math.abs(normalizedBeta) - 180;
    }

    const absBeta = Math.abs(normalizedBeta);
    const absGamma = Math.abs(gamma);
    const isLevel = absBeta <= LEVEL_THRESHOLD && absGamma <= LEVEL_THRESHOLD;

    const tiltY = Math.max(-1, Math.min(1, normalizedBeta / 45));
    const tiltX = Math.max(-1, Math.min(1, gamma / 45));

    setState((prev) => ({
      ...prev,
      beta: normalizedBeta,
      gamma,
      isLevel,
      supported: true,
      receiving: true,
      permission: "granted",
      tiltX,
      tiltY,
    }));
  }, []);

  const requestPermission = useCallback(async () => {
    const DOE = DeviceOrientationEvent as unknown as OrientationPermission;
    if (typeof DOE.requestPermission === "function") {
      try {
        const result = await DOE.requestPermission();
        setState((prev) => ({
          ...prev,
          permission: result,
          supported: true,
        }));
        return result === "granted";
      } catch {
        setState((prev) => ({ ...prev, permission: "denied" }));
        return false;
      }
    }
    setState((prev) => ({ ...prev, permission: "granted", supported: true }));
    return true;
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const hasOrientation =
      "DeviceOrientationEvent" in window ||
      "ondeviceorientation" in window;

    if (!hasOrientation) {
      setState((prev) => ({
        ...prev,
        supported: false,
        permission: "denied",
      }));
      return;
    }

    setState((prev) => ({ ...prev, supported: true }));

    const DOE = DeviceOrientationEvent as unknown as OrientationPermission;
    const needsPrompt = typeof DOE.requestPermission === "function";

    if (needsPrompt) {
      setState((prev) =>
        prev.permission === "granted"
          ? prev
          : { ...prev, permission: "prompt" },
      );
    }

    window.addEventListener("deviceorientation", handleOrientation, true);

    // PC 等でイベントが来ない場合はセンサー無効扱いへフォールバック
    const timeoutId = window.setTimeout(() => {
      setState((prev) => {
        if (prev.receiving) return prev;
        return { ...prev, supported: false };
      });
    }, 1800);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [enabled, handleOrientation]);

  return { ...state, requestPermission };
}
