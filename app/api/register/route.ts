import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

import {
  clearFailedLogins,
  createUser,
  findUserByEmail,
} from "@/lib/auth-memory-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Datos de registro inválidos." },
        { status: 400 },
      );
    }

    const { name, email, password } = body as Record<string, unknown>;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { message: "Nombre, correo y contraseña son obligatorios." },
        { status: 400 },
      );
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      return NextResponse.json(
        { message: "Nombre, correo y contraseña son obligatorios." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Ingresa un correo electrónico válido." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 },
      );
    }

    if (findUserByEmail(normalizedEmail)) {
      return NextResponse.json(
        { message: "Ya existe un usuario registrado con ese correo." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    createUser({
      id: randomUUID(),
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
    });
    clearFailedLogins(normalizedEmail);

    return NextResponse.json(
      { message: "Usuario registrado correctamente." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "USER_ALREADY_EXISTS") {
      return NextResponse.json(
        { message: "Ya existe un usuario registrado con ese correo." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "No se pudo registrar el usuario." },
      { status: 500 },
    );
  }
}
