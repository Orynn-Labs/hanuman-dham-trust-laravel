import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

interface CountUpProps {
  target: number;
  suffix?: string;
  durationMs?: number;
}

export function CountUp({
  target,
  suffix = "",
  durationMs = 1100,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const [animatedValue, setAnimatedValue] = useState<number | null>(null);

  useEffect(() => {
    if (!isInView || shouldReduceMotion) {
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, shouldReduceMotion, target, durationMs]);

  const valueToRender = shouldReduceMotion ? target : (animatedValue ?? target);

  return (
    <span ref={ref} className="tabular-nums">
      {valueToRender.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
