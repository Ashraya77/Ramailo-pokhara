"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Copy, Share2 } from "lucide-react";

const button = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-sm font-semibold text-primary hover:underline disabled:opacity-40";

const subscribeToCapabilities = () => () => {};

export function ArticleActions({ title, url }: { title: string; url: string }) {
  const canShare = useSyncExternalStore(subscribeToCapabilities, () => typeof navigator.share === "function", () => false);
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState(false);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const body = document.getElementById("article-body");
    body?.style.setProperty("--reading-offset", `${step * 0.125}rem`);
    return () => { body?.style.removeProperty("--reading-offset"); };
  }, [step]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setManual(false);
      setMessage("लिङ्क प्रतिलिपि भयो");
    } catch {
      setManual(true);
      setMessage("लिङ्क छानेर प्रतिलिपि गर्नुहोस्");
    }
  }

  async function share() {
    try { await navigator.share({ title, url }); }
    catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  }

  return (
    <div className="mb-5 border-y border-border py-1">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <div className="flex items-center">
          <button type="button" onClick={copy} className={button}><Copy size={16} />लिङ्क प्रतिलिपि</button>
          {canShare && <button type="button" onClick={share} aria-label="समाचार साझा गर्नुहोस्" className={button}><Share2 size={17} /></button>}
        </div>
        <div role="group" aria-label="लेखको अक्षर आकार" className="flex border-l border-border">
          <button className={button} aria-label="अक्षर सानो बनाउनुहोस्" disabled={step <= -1} onClick={() => setStep(step - 1)}>अ−</button>
          <button className={button} aria-label="अक्षर ठूलो बनाउनुहोस्" disabled={step >= 3} onClick={() => setStep(step + 1)}>अ+</button>
        </div>
      </div>
      <p role="status" className="text-sm text-primary">{message}</p>
      {manual && <input aria-label="समाचारको लिङ्क" className="h-11 w-full" readOnly value={url} onFocus={e => e.target.select()} />}
    </div>
  );
}

export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const article = document.getElementById("reading-article");
    const navigation = document.querySelector("[data-public-navigation]");
    if (!bar || !article || !navigation) return;
    function update() {
      if (!bar || !article || !navigation) return;
      const navBottom = navigation.getBoundingClientRect().bottom;
      const rect = article.getBoundingClientRect();
      const distance = rect.height - (window.innerHeight - navigation.clientHeight);
      const fraction = distance > 0 ? (navigation.clientHeight - rect.top) / distance : Number(rect.bottom <= window.innerHeight);
      bar.style.top = `${navBottom}px`;
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, fraction))})`;
      bar.hidden = rect.bottom <= navBottom;
    }
    const observer = new ResizeObserver(update);
    observer.observe(article);
    observer.observe(navigation);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-x-0 z-30 h-0.5 origin-left scale-x-0 bg-accent" />;
}
