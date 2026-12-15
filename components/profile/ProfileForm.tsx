"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { playSubmit, playSuccess } from "@/lib/sound";

async function processImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new window.Image();
  img.src = url;
  await new Promise((res, rej) => {
    img.onload = () => res(null);
    img.onerror = () => rej(new Error("load"));
  });

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    URL.revokeObjectURL(url);
    throw new Error("canvas");
  }

  const min = Math.min(img.width, img.height);
  const sx = (img.width - min) / 2;
  const sy = (img.height - min) / 2;
  ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
  URL.revokeObjectURL(url);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function ProfileForm({
  user,
}: {
  user: { name: string; email: string; image: string | null };
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [image, setImage] = useState<string | null>(user.image);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = name !== user.name || image !== user.image;

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image is too large. Keep it under 5 MB.");
      return;
    }
    try {
      const dataUrl = await processImage(file);
      setImage(dataUrl);
      setError(null);
      setSaved(false);
    } catch {
      setError("Couldn't read that image. Try another one.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dirty || loading) return;
    playSubmit();
    setError(null);
    setSaved(false);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image: image ?? "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Couldn't save your profile.");
        return;
      }
      playSuccess();
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const initial = (name.trim() || "U").charAt(0).toUpperCase();

  return (
    <div className="relative z-10 mx-auto max-w-2xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted transition-colors hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
              <path d="M19 12H5m0 0l6-6m-6 6l6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to dashboard
          </Link>
          <ThemeToggle />
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">
          Profile
        </h1>
        <p className="mt-1.5 text-sm text-muted">Manage your photo and display name.</p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="overflow-hidden rounded-2xl border border-line-strong bg-surface"
      >
        <div className="border-b border-line px-6 py-4">
          <h2 className="text-sm font-semibold text-foreground">Account details</h2>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              className={`group relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-full border transition-all ${
                dragging
                  ? "border-accent"
                  : "border-line-strong hover:border-accent"
              }`}
            >
              {image ? (
                <Image
                  src={image}
                  alt={name}
                  width={112}
                  height={112}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="grid h-full w-full place-items-center bg-surface-elevated font-display text-4xl font-semibold text-accent-text">
                  {initial}
                </span>
              )}
              <span className="absolute inset-0 grid place-items-center bg-background/75 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="text-xs font-medium text-foreground">Change photo</span>
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </button>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-display text-lg font-semibold text-foreground">
                {name || "Your name"}
              </h3>
              <p className="mt-0.5 text-sm text-muted">{user.email}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Click or drag a JPG, PNG, or WebP photo here. Images are cropped and resized to 256&times;256.
              </p>
              {image && (
                <button
                  type="button"
                  data-sound="delete"
                  onClick={() => {
                    setImage(null);
                    setSaved(false);
                  }}
                  className="mt-3 text-xs font-medium text-accent-text transition-colors hover:opacity-80"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 space-y-5">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
                Display name
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                minLength={2}
                maxLength={60}
                className="w-full rounded-xl border border-line-strong bg-surface-elevated/60 px-4 py-3 text-sm text-foreground placeholder:text-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/30"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
                Email
              </label>
              <input
                id="email"
                value={user.email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-line bg-surface-elevated/40 px-4 py-3 text-sm text-muted outline-none"
              />
              <p className="mt-1.5 text-xs text-muted">Your account email cannot be changed.</p>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-5 overflow-hidden rounded-xl border border-accent/40 bg-accent/12 px-4 py-3 text-sm text-foreground"
              >
                {error}
              </motion.p>
            )}
            {saved && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-5 overflow-hidden rounded-xl border border-line-strong bg-surface-elevated px-4 py-3 text-sm text-foreground"
              >
                Profile updated.
              </motion.p>
            )}
          </AnimatePresence>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!dirty || loading}
              data-sound="custom"
              className="rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Saving…" : "Save changes"}
            </button>
            {!dirty && <span className="text-xs text-muted">No unsaved changes</span>}
          </div>
        </div>
      </motion.form>
    </div>
  );
}
