import { ChevronsRight } from "lucide-react";
import { useEffect, useRef, type RefObject } from "react";

type IntroProps = { dialog: RefObject<HTMLDialogElement | null> };

export function Ignition({ dialog }: IntroProps) {
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function close() {
      element?.close();
    }

    // Also cover browsers where the animation ends before hydration or is disabled.
    function armTimeout() {
      window.clearTimeout(closeTimer.current);
      if (element?.open) closeTimer.current = window.setTimeout(close, 2400);
    }

    element.addEventListener("toggle", armTimeout);
    motion.addEventListener("change", close);
    if (root.hasAttribute("data-rofa-intro") && !motion.matches) {
      element.showModal();
      armTimeout();
    }
    root.removeAttribute("data-rofa-intro");
    return () => {
      window.clearTimeout(closeTimer.current);
      element.removeEventListener("toggle", armTimeout);
      motion.removeEventListener("change", close);
    };
  }, [dialog]);

  return (
    <dialog
      className="ignition"
      ref={dialog}
      aria-label="ROFA – Centru Tehnic Auto"
      onAnimationEnd={event => {
        if (event.animationName === "ignition-exit") event.currentTarget.close();
      }}
    >
      <div className="ignition-lockup" aria-hidden="true">
        <div className="ignition-mark">
          <img src="/media/rofa-header.svg" width="1510" height="304" alt="" />
          <svg viewBox="0 0 1510 304" fill="none">
            <path className="ignition-roof" pathLength="1"
              d="M111 270Q133 146 182 139Q209 127 256 122C325 46 349 2 552 24" />
            <path className="ignition-led" d="M291 222L317 201L340 203L314 223Z" />
            <path className="ignition-led" d="M324 224L350 204L372 206L347 225Z" />
          </svg>
        </div>
        <span>Centru tehnic auto</span>
      </div>
      <button type="button" className="skip-intro" onClick={() => dialog.current?.close()}>
        Sari peste animație <ChevronsRight size={18} aria-hidden="true" />
      </button>
    </dialog>
  );
}
