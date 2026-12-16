import {
  DefaultAzureCredential,
  ManagedIdentityCredential,
} from "@azure/identity";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "#/generated/prisma/client";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const MYSQL_SCOPE = "https://ossrdbms-aad.database.windows.net/.default";

const TOKEN_REFRESH_BUFFER = 5 * 60 * 1000;

const CONNECTION_LIMIT = 10;

const requiredEnv = [
  "AZURE_MYSQL_HOST",
  "AZURE_MYSQL_DATABASE",
  "AZURE_MYSQL_USER",
] as const;

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`${key} is not set`);
  }
}

// --------------------------------------------------
// Azure Identity
// --------------------------------------------------

const isProduction = process.env.NODE_ENV === "production";

export const credential = isProduction
  ? new ManagedIdentityCredential(process.env.AZURE_CLIENT_ID || undefined)
  : new DefaultAzureCredential();

// --------------------------------------------------
// Prisma client management
// --------------------------------------------------

type ClientState = {
  client: PrismaClient;
  expiresOnTimestamp: number;
  active: number;
  retired: boolean;
  disconnecting: boolean;
};

type PrismaManager = {
  current?: ClientState;
  initializing?: Promise<ClientState>;
  clients: Set<ClientState>;
};

declare global {
  // eslint-disable-next-line no-var
  var __prismaManager: PrismaManager | undefined;

  // eslint-disable-next-line no-var
  var __prismaProxy: PrismaClient | undefined;
}

const manager: PrismaManager = globalThis.__prismaManager ?? {
  clients: new Set<ClientState>(),
};

globalThis.__prismaManager = manager;

// --------------------------------------------------
// Create authenticated Prisma client
// --------------------------------------------------

async function createPrismaClient(): Promise<ClientState> {
  const token = await credential.getToken(MYSQL_SCOPE);

  if (!token) {
    throw new Error("Unable to acquire Azure MySQL access token");
  }

  const adapter = new PrismaMariaDb({
    host: process.env.AZURE_MYSQL_HOST!,
    port: Number(process.env.AZURE_MYSQL_PORT || 3306),
    user: process.env.AZURE_MYSQL_USER!,
    password: token.token,
    database: process.env.AZURE_MYSQL_DATABASE!,

    connectionLimit: CONNECTION_LIMIT,
    connectTimeout: 5_000,
    acquireTimeout: 10_000,
    idleTimeout: 300,

    ssl: {
      rejectUnauthorized: true,
    },
  });

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  const state: ClientState = {
    client,
    expiresOnTimestamp: token.expiresOnTimestamp,
    active: 0,
    retired: false,
    disconnecting: false,
  };

  manager.clients.add(state);

  return state;
}

// --------------------------------------------------
// Client lifecycle
// --------------------------------------------------

async function getClient(): Promise<ClientState> {
  const current = manager.current;

  if (
    current &&
    current.expiresOnTimestamp - Date.now() > TOKEN_REFRESH_BUFFER
  ) {
    return current;
  }

  // Only one token refresh/client initialization at a time.
  if (!manager.initializing) {
    manager.initializing = createPrismaClient()
      .then((next) => {
        const previous = manager.current;

        manager.current = next;

        if (previous) {
          previous.retired = true;
          void disconnectIfIdle(previous);
        }

        return next;
      })
      .finally(() => {
        manager.initializing = undefined;
      });
  }

  return manager.initializing;
}

async function disconnectIfIdle(state: ClientState): Promise<void> {
  if (!state.retired || state.active !== 0 || state.disconnecting) {
    return;
  }

  state.disconnecting = true;

  try {
    await state.client.$disconnect();
  } finally {
    manager.clients.delete(state);
  }
}

// --------------------------------------------------
// Execute Prisma operation
// --------------------------------------------------

async function execute(path: PropertyKey[], args: unknown[]): Promise<unknown> {
  if (path.length === 0) {
    throw new Error("Invalid Prisma operation");
  }

  const state = await getClient();

  state.active++;

  try {
    let parent: unknown = state.client;

    for (const key of path.slice(0, -1)) {
      parent = Reflect.get(parent as object, key);
    }

    const method = Reflect.get(parent as object, path[path.length - 1]!);

    if (typeof method !== "function") {
      throw new Error(`Invalid Prisma operation: ${path.join(".")}`);
    }

    return await Reflect.apply(method, parent, args);
  } finally {
    state.active--;

    if (state.retired) {
      await disconnectIfIdle(state);
    }
  }
}

// --------------------------------------------------
// Lazy Prisma proxy
// --------------------------------------------------

function createPrismaProxy(path: PropertyKey[] = []): object {
  const target = function () {};

  return new Proxy(target, {
    get(_target, property) {
      // Prevent JavaScript from treating the proxy as a Promise.
      if (property === "then") {
        return undefined;
      }

      return createPrismaProxy([...path, property]);
    },

    apply(_target, _thisArg, args) {
      return execute(path, args);
    },
  });
}

// --------------------------------------------------
// Export singleton
// --------------------------------------------------

export const prisma =
  globalThis.__prismaProxy ?? (createPrismaProxy() as unknown as PrismaClient);

if (process.env.NODE_ENV !== "production") {
  globalThis.__prismaProxy = prisma;
}

// --------------------------------------------------
// Graceful shutdown
// --------------------------------------------------

export async function disconnectPrisma(): Promise<void> {
  const states = [...manager.clients];

  manager.current = undefined;

  await Promise.all(
    states.map(async (state) => {
      state.retired = true;
      await disconnectIfIdle(state);
    }),
  );
}
