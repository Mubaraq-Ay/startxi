"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { graphicFormats, type GraphicFormat } from "@/lib/graphic-formats";
import type { TemplateId } from "@/lib/graphic-style";

const surfaces: Partial<Record<TemplateId, string>> = {
  broadcast: "#18222a",
  minimal: "#f1f0e8",
  matchday: "#101711",
  tournament: "#222135",
};

export function GraphicFrame({
  children, format, template, primary, captureRef,
}: {
  children: ReactNode;
  format: GraphicFormat;
  template: TemplateId;
  primary: string;
  captureRef?: Ref<HTMLDivElement>;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { width, height } = graphicFormats[format];

  useLayoutEffect(() => {
    const outer = frame.current;
    const inner = content.current;
    if (!outer || !inner) return;
    const fit = () => {
      if (outer.clientHeight && inner.offsetHeight) {
        setScale(Math.min(1, outer.clientHeight / inner.offsetHeight));
      }
    };
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    observer.observe(inner);
    fit();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="relative overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      <div ref={captureRef} className="absolute inset-0 overflow-hidden" style={{ backgroundColor: surfaces[template] ?? primary }}>
        <div
          ref={content}
          className="absolute top-1/2 left-1/2 w-full"
          style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
