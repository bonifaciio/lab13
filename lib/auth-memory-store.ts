import "server-only";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
};

type FailedLogin = {
  attempts: number;
  lockedUntil: number | null;
};

const MAX_FAILED_ATTEMPTS = 3;
const LOCK_TIME_MS = 15 * 60 * 1000;

type AuthMemoryStore = {
  users: Map<string, StoredUser>;
  failedLogins: Map<string, FailedLogin>;
};

const globalForAuth = globalThis as typeof globalThis & {
  authMemoryStore?: AuthMemoryStore;
};

const store =
  globalForAuth.authMemoryStore ??
  ({
    users: new Map<string, StoredUser>(),
    failedLogins: new Map<string, FailedLogin>(),
  } satisfies AuthMemoryStore);

globalForAuth.authMemoryStore = store;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return store.users.get(normalizeEmail(email));
}

export function createUser(user: StoredUser): StoredUser {
  const email = normalizeEmail(user.email);

  if (store.users.has(email)) {
    throw new Error("USER_ALREADY_EXISTS");
  }

  const normalizedUser = { ...user, email };
  store.users.set(email, normalizedUser);

  return normalizedUser;
}

export function assertLoginIsNotLocked(email: string): void {
  const normalizedEmail = normalizeEmail(email);
  const login = store.failedLogins.get(normalizedEmail);

  if (!login?.lockedUntil) {
    return;
  }

  if (login.lockedUntil > Date.now()) {
    const remainingMinutes = Math.ceil(
      (login.lockedUntil - Date.now()) / 60_000,
    );

    throw new Error(
      `Cuenta bloqueada temporalmente. Intenta nuevamente en ${remainingMinutes} minuto(s).`,
    );
  }

  store.failedLogins.delete(normalizedEmail);
}

export function registerFailedLogin(email: string): never {
  const normalizedEmail = normalizeEmail(email);
  const current = store.failedLogins.get(normalizedEmail);
  const attempts = (current?.attempts ?? 0) + 1;

  if (attempts >= MAX_FAILED_ATTEMPTS) {
    store.failedLogins.set(normalizedEmail, {
      attempts,
      lockedUntil: Date.now() + LOCK_TIME_MS,
    });

    throw new Error(
      "Cuenta bloqueada durante 15 minutos por 3 intentos fallidos.",
    );
  }

  store.failedLogins.set(normalizedEmail, {
    attempts,
    lockedUntil: null,
  });

  throw new Error(
    `Credenciales incorrectas. Intento ${attempts} de ${MAX_FAILED_ATTEMPTS}.`,
  );
}

export function clearFailedLogins(email: string): void {
  store.failedLogins.delete(normalizeEmail(email));
}
