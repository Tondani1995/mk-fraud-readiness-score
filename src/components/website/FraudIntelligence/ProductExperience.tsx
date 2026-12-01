"use client";
import { useEffect, useRef } from "react";
import { productMarkup } from "./markup";

declare global {
  interface Window { mkFiMountProduct?: (root: HTMLElement) => () => void }
}
let modulePromise: Promise<void> | undefined;
function loadRuntime(): Promise<void> {
  if (window.mkFiMountProduct) return Promise.resolve();
  if (!modulePromise) modulePromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/fi-demo/assets/js/site-native.js";
    script.onload = () => window.mkFiMountProduct ? resolve() : reject(new Error("MK Fraud Intelligence runtime unavailable"));
    script.onerror = () => reject(new Error("MK Fraud Intelligence runtime could not load"));
    document.head.appendChild(script);
  }).catch((error: unknown) => { modulePromise = undefined; throw error; });
  return modulePromise;
}
export default function ProductExperience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const element = root.current;
    if (!element) return;
    loadRuntime().then(() => {
      if (active && window.mkFiMountProduct) cleanup = window.mkFiMountProduct(element);
    }).catch(() => {
      if (!active) return;
      const caption = element.querySelector("#discCaption");
      if (caption) caption.textContent = "The interactive exhibit could not load. You can still explore the workspace or contact MK.";
    });
    return () => { active = false; cleanup?.(); };
  }, []);
  return <main ref={root} className="mk-fi-product" dangerouslySetInnerHTML={{ __html: productMarkup }} />;
}
