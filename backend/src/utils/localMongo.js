const fs = require("fs");
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");

let mongoProcess;

const getMongoBinaryPath = () =>
  path.join(
    __dirname,
    "..",
    "..",
    "node_modules",
    ".cache",
    "mongodb-memory-server",
    "mongod-x64-win32-7.0.24.exe"
  );

const parseMongoPort = (mongoUri) => {
  const match = mongoUri.match(/:(\d+)\//);
  return match ? Number(match[1]) : 27017;
};

const waitForPort = (port, timeoutMs = 15000) =>
  new Promise((resolve, reject) => {
    const startedAt = Date.now();

    const tryConnect = () => {
      const socket = net.createConnection({ port, host: "127.0.0.1" });

      socket.on("connect", () => {
        socket.end();
        resolve();
      });

      socket.on("error", () => {
        socket.destroy();
        if (Date.now() - startedAt > timeoutMs) {
          reject(new Error(`Local MongoDB did not start on port ${port}`));
          return;
        }
        setTimeout(tryConnect, 300);
      });
    };

    tryConnect();
  });

const ensureLocalMongo = async (mongoUri) => {
  const port = parseMongoPort(mongoUri);

  try {
    await waitForPort(port, 1000);
    return;
  } catch (_error) {
    // Nothing is listening on the target port yet.
  }

  if (mongoProcess) {
    await waitForPort(port);
    return;
  }

  const binaryPath = getMongoBinaryPath();
  if (!fs.existsSync(binaryPath)) {
    throw new Error(
      "Local MongoDB fallback binary is missing. Run `npm install` in backend once to download dependencies."
    );
  }

  const workingDir = path.join(__dirname, "..", "..", ".local-mongo");
  const dbPath = path.join(workingDir, "data");
  const logPath = path.join(workingDir, "mongo.log");
  fs.mkdirSync(dbPath, { recursive: true });

  mongoProcess = spawn(
    binaryPath,
    [
      "--dbpath",
      dbPath,
      "--bind_ip",
      "127.0.0.1",
      "--port",
      String(port),
      "--logpath",
      logPath,
    ],
    {
      stdio: "ignore",
      windowsHide: true,
    }
  );

  mongoProcess.on("exit", () => {
    mongoProcess = null;
  });

  const shutdown = () => {
    if (mongoProcess && !mongoProcess.killed) {
      mongoProcess.kill();
    }
  };

  process.once("exit", shutdown);
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  await waitForPort(port);
};

module.exports = { ensureLocalMongo };
