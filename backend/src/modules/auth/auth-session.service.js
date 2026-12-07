
const crypto = require("crypto");

const env = require("../../config/env");
const { redisClient } = require("../../config/redis");

const {
  generateRefreshToken,
  hashRefreshToken,
} = require("../../utils/refresh-token");

const REFRESH_SESSION_PREFIX = "auth:refresh:";
const USER_SESSIONS_PREFIX = "auth:user-sessions:";

// Redis keys
const getRefreshSessionKey = (sessionId) =>
  `${REFRESH_SESSION_PREFIX}${sessionId}`;

const getUserSessionsKey = (userId) =>
  `${USER_SESSIONS_PREFIX}${userId}`;

// Generate a refresh session and store it in Redis.
const createRefreshSession = async (userId) => {
  if (!redisClient.isReady) {
    throw new Error("Redis is not ready");
  }

  const normalizedUserId = userId.toString();

  const { sessionId, secret, token } = generateRefreshToken();

  const now = Date.now();

  const absoluteExpiresAt =
    now + env.refreshSessionMaxAgeSeconds * 1000;

  const sessionKey = getRefreshSessionKey(sessionId);
  const userSessionsKey = getUserSessionsKey(normalizedUserId);

  const tokenHash = hashRefreshToken(secret);

  await redisClient
    .multi()
    .hSet(sessionKey, {
      userId: normalizedUserId,
      tokenHash,
      createdAt: String(now),
      absoluteExpiresAt: String(absoluteExpiresAt),
    })
    .expire(sessionKey, env.refreshTokenTtlSeconds)
    .sAdd(userSessionsKey, sessionId)
    .expire(userSessionsKey, env.refreshSessionMaxAgeSeconds)
    .exec();

  return {
    refreshToken: token,
    sessionId,
    expiresIn: env.refreshTokenTtlSeconds,
  };
};

// Parse and validate the refresh token format.
const parseRefreshToken = (token) => {
  if (typeof token !== "string") {
    return null;
  }

  const separatorIndex = token.indexOf(".");

  if (separatorIndex === -1) {
    return null;
  }

  const sessionId = token.slice(0, separatorIndex);
  const secret = token.slice(separatorIndex + 1);

  if (
    !/^[a-f0-9]{32}$/.test(sessionId) ||
    !/^[A-Za-z0-9_-]{43}$/.test(secret)
  ) {
    return null;
  }

  return { sessionId, secret };
};

// Retrieve and validate a refresh session.
const getRefreshSession = async (token) => {
  if (!redisClient.isReady) {
    throw new Error("Redis is not ready");
  }

  const parsedToken = parseRefreshToken(token);

  if (!parsedToken) {
    return null;
  }

  const { sessionId, secret } = parsedToken;

  const sessionKey = getRefreshSessionKey(sessionId);

  const session = await redisClient.hGetAll(sessionKey);

  if (!session.userId || !session.tokenHash) {
    return null;
  }

  const expectedHash = Buffer.from(session.tokenHash, "hex");
  const receivedHash = Buffer.from(
    hashRefreshToken(secret),
    "hex"
  );

  if (
    expectedHash.length !== receivedHash.length ||
    !crypto.timingSafeEqual(expectedHash, receivedHash)
  ) {
    return null;
  }

  const absoluteExpiresAt = Number(session.absoluteExpiresAt);

  if (
    !Number.isFinite(absoluteExpiresAt) ||
    absoluteExpiresAt <= Date.now()
  ) {
    await revokeRefreshSession(session.userId, sessionId);
    return null;
  }

  return {
    userId: session.userId,
    sessionId,
    createdAt: Number(session.createdAt),
    absoluteExpiresAt,
  };
};

// Rotate refresh token atomically.
// The old token becomes invalid as soon as rotation succeeds.
const rotateRefreshSession = async (oldToken) => {
  if (!redisClient.isReady) {
    throw new Error("Redis is not ready");
  }

  const parsedToken = parseRefreshToken(oldToken);

  if (!parsedToken) {
    return null;
  }

  const { sessionId, secret } = parsedToken;

  const sessionKey = getRefreshSessionKey(sessionId);

  const newSecret = crypto.randomBytes(32).toString("base64url");
  const newToken = `${sessionId}.${newSecret}`;

  const newTokenHash = hashRefreshToken(newSecret);

  const now = Date.now();

  const script = `
    local storedHash = redis.call("HGET", KEYS[1], "tokenHash")

    if not storedHash then
      return 0
    end

    if storedHash ~= ARGV[1] then
      return -1
    end

    local absoluteExpiresAt =
      tonumber(redis.call("HGET", KEYS[1], "absoluteExpiresAt"))

    if not absoluteExpiresAt or absoluteExpiresAt <= tonumber(ARGV[3]) then
      redis.call("DEL", KEYS[1])
      redis.call("SREM", KEYS[2], ARGV[4])
      return -2
    end

    local remainingLifetime = absoluteExpiresAt - tonumber(ARGV[3])
    local ttl = math.min(tonumber(ARGV[5]), math.floor(remainingLifetime / 1000))

    if ttl <= 0 then
      redis.call("DEL", KEYS[1])
      redis.call("SREM", KEYS[2], ARGV[4])
      return -2
    end

    redis.call("HSET", KEYS[1], "tokenHash", ARGV[2])
    redis.call("EXPIRE", KEYS[1], ttl)

    return ttl
  `;

  const session = await redisClient.hGetAll(sessionKey);

  if (!session.userId) {
    return null;
  }

  const userSessionsKey = getUserSessionsKey(session.userId);

  const result = await redisClient.eval(script, {
    keys: [sessionKey, userSessionsKey],
    arguments: [
      hashRefreshToken(secret),
      newTokenHash,
      String(now),
      sessionId,
      String(env.refreshTokenTtlSeconds),
    ],
  });

  if (result <= 0) {
    return null;
  }

  return {
    refreshToken: newToken,
    sessionId,
    userId: session.userId,
    expiresIn: result,
  };
};

// Revoke one refresh session.
const revokeRefreshSession = async (userId, sessionId) => {
  if (!redisClient.isReady) {
    throw new Error("Redis is not ready");
  }

  const normalizedUserId = userId.toString();

  await redisClient
    .multi()
    .del(getRefreshSessionKey(sessionId))
    .sRem(getUserSessionsKey(normalizedUserId), sessionId)
    .exec();
};

// Revoke all sessions belonging to a user.
const revokeAllUserSessions = async (userId) => {
  if (!redisClient.isReady) {
    throw new Error("Redis is not ready");
  }

  const normalizedUserId = userId.toString();

  const userSessionsKey = getUserSessionsKey(normalizedUserId);

  const sessionIds = await redisClient.sMembers(userSessionsKey);

  if (sessionIds.length === 0) {
    return 0;
  }

  const transaction = redisClient.multi();

  for (const sessionId of sessionIds) {
    transaction.del(getRefreshSessionKey(sessionId));
  }

  transaction.del(userSessionsKey);

  await transaction.exec();

  return sessionIds.length;
};

module.exports = {
  createRefreshSession,
  getRefreshSession,
  rotateRefreshSession,
  revokeRefreshSession,
  revokeAllUserSessions,
};
