"use client";
import { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

// Coretan tangan di sekitar teks. type: underline | circle | highlight | box | bracket
export default function Tandai({ children, type = "underline", color = "#FFB02E", delay = 200 }) {
  const ref = useRef(null);

  useEffect(() => {
    const mark = annotate(ref.current, {
      type,
      color,
      strokeWidth: 2.5,
      padding: type === "circle" ? 8 : 3,
      multiline: true,
      animationDuration: 800,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    let timer;
    // Baru digambar saat teksnya terlihat di layar
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      timer = setTimeout(() => mark.show(), delay);
      observer.disconnect();
    }, { threshold: 1 });
    observer.observe(ref.current);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mark.remove();
    };
  }, [type, color, delay]);

  return <span ref={ref}>{children}</span>;
}
