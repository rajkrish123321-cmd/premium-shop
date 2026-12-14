"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export type ToastData = { id: number; title: string; text: string; tone?: "info" | "done" | "removed"; image?: string; action?: { label: string; onClick: () => void } };

// A small notice that slides in, counts itself down and leaves on its own.
// Press and hold to keep it, swipe it sideways or tap × to send it away early.
export default function SmartToast({ toast, onClose, duration = 3200 }: { toast: ToastData | null; onClose: () => void; duration?: number }) {
	const [paused, setPaused] = useState(false);
	const remaining = useRef(duration);
	const startedAt = useRef(0);
	const toastId = toast?.id;

	useEffect(() => {
		remaining.current = duration;
		setPaused(false);
	}, [toastId, duration]);

	useEffect(() => {
		if (toastId === undefined || paused) return;
		startedAt.current = Date.now();
		const timer = window.setTimeout(onClose, Math.max(remaining.current, 400));
		return () => {
			window.clearTimeout(timer);
			remaining.current -= Date.now() - startedAt.current;
		};
	}, [toastId, paused, onClose]);

	return (
		<div className="tj-toast-wrap" aria-live="polite">
			<AnimatePresence>
				{toast && (
					<motion.div
						key={toast.id}
						className={`tj-toast${toast.tone ? ` is-${toast.tone}` : ""}`}
						role="status"
						initial={{ y: 48, opacity: 0, scale: 0.94 }}
						animate={{ y: 0, opacity: 1, scale: 1 }}
						exit={{ y: 28, opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
						transition={{ type: "spring", stiffness: 460, damping: 32 }}
						drag="x"
						dragSnapToOrigin
						dragElastic={0.6}
						onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500) onClose(); }}
						onPointerDown={() => setPaused(true)}
						onPointerUp={() => setPaused(false)}
						onPointerCancel={() => setPaused(false)}
						onMouseLeave={() => setPaused(false)}
					>
						{toast.image ? <span className="tj-toast-thumb" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={toast.image} alt="" /><i>{toast.tone === "removed" ? "−" : "✓"}</i></span> : <span className="tj-toast-icon" aria-hidden="true">
							{toast.tone === "done"
								? <svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
								: <svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>}
						</span>}
						<span className="tj-toast-copy"><strong>{toast.title}</strong><span>{toast.text}</span></span>
						{toast.action && <button type="button" className="tj-toast-action" onPointerDown={event => event.stopPropagation()} onClick={() => { toast.action?.onClick(); onClose(); }}>{toast.action.label}</button>}
						<button type="button" className="tj-toast-x" aria-label="Close message" onPointerDown={event => event.stopPropagation()} onClick={onClose}>
							<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
						</button>
						<span className="tj-toast-timer" aria-hidden="true"><span style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? "paused" : "running" }} /></span>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
