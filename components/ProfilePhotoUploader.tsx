"use client";

import { type ChangeEvent, useEffect, useId, useState } from "react";

type ProfilePhotoUploaderProps = {
  userEmail: string;
  userInitial: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfilePhotoUploader({
  userEmail,
  userInitial,
}: ProfilePhotoUploaderProps) {
  const inputId = useId();
  const storageKey = `profile-photo:${userEmail.toLowerCase()}`;
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setPhoto(localStorage.getItem(storageKey));
  }, [storageKey]);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError("");

    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Selecciona una imagen JPG, PNG o WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("La imagen debe pesar como máximo 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("No se pudo leer la imagen seleccionada.");
        return;
      }

      try {
        localStorage.setItem(storageKey, reader.result);
        setPhoto(reader.result);
      } catch {
        setError("No hay suficiente espacio para guardar esta imagen.");
      }
    };

    reader.onerror = () => {
      setError("No se pudo leer la imagen seleccionada.");
    };

    reader.readAsDataURL(file);
  }

  return (
    <div className="-mt-12 mb-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-900 text-3xl font-bold text-white shadow-md">
          {photo ? (
            <img
              src={photo}
              alt="Foto de perfil"
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-label="Inicial del usuario">{userInitial}</span>
          )}
        </div>

        <div className="pb-1">
          <label
            htmlFor={inputId}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-within:ring-4 focus-within:ring-blue-100"
          >
            Subir foto
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="sr-only"
          />
          <p className="mt-2 text-xs text-slate-500">
            JPG, PNG o WebP. Máximo 2 MB.
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
