const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PORT) || 8081;
const appOrigin = new URL(process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`).origin;
const redirectUri = process.env.STRAVA_REDIRECT_URI || `${appOrigin}/api/strava/callback`;
const clientId = process.env.STRAVA_CLIENT_ID || "";
const clientSecret = process.env.STRAVA_CLIENT_SECRET || "";
const sessionCookie = "openpace_strava_session";
const stateCookie = "openpace_strava_oauth_state";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 30;
const sessions = new Map();
const pendingStates = new Map();

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

function isConfigured() {
  return Boolean(clientId && clientSecret);
}

function cookieOptions(maxAge) {
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${appOrigin.startsWith("https:") ? "; Secure" : ""}`;
}

function readCookies(header = "") {
  return Object.fromEntries(header.split(";").map(part => {
    const separator = part.indexOf("=");
    if (separator < 0) return ["", ""];
    return [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
  }).filter(([name]) => name));
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(value));
}

function sendRedirect(response, location, clearState = false) {
  const headers = { Location: new URL(location, appOrigin).toString() };
  if (clearState) headers["Set-Cookie"] = `${stateCookie}=; ${cookieOptions(0)}`;
  response.writeHead(303, headers);
  response.end();
}

function getSession(request) {
  const id = readCookies(request.headers.cookie)[sessionCookie];
  const session = id && sessions.get(id);
  if (!session) return null;
  if (Date.now() - session.lastUsedAt > sessionMaxAgeSeconds * 1000) {
    sessions.delete(id);
    return null;
  }
  session.lastUsedAt = Date.now();
  return session;
}

async function postStravaForm(values) {
  const response = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(values),
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error("Strava token request failed");
    error.status = response.status;
    throw error;
  }
  return result;
}

async function getAccessToken(session) {
  if (session.expiresAt > Math.floor(Date.now() / 1000) + 60) return session.accessToken;
  const token = await postStravaForm({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
    refresh_token: session.refreshToken
  });
  if (!token.access_token || !token.refresh_token || !Number.isFinite(token.expires_at)) {
    throw new Error("Strava returned an incomplete refreshed token");
  }
  session.accessToken = token.access_token;
  session.refreshToken = token.refresh_token;
  session.expiresAt = token.expires_at;
  return session.accessToken;
}

async function handleStravaApi(request, response, url) {
  if (url.pathname === "/api/strava/status" && request.method === "GET") {
    const session = getSession(request);
    sendJson(response, 200, { configured: isConfigured(), connected: Boolean(session) });
    return;
  }

  if (url.pathname === "/api/strava/connect" && request.method === "GET") {
    if (!isConfigured()) {
      sendJson(response, 503, { error: "Set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET on the server first." });
      return;
    }
    const now = Date.now();
    for (const [state, expiresAt] of pendingStates) {
      if (expiresAt < now) pendingStates.delete(state);
    }
    const state = crypto.randomBytes(32).toString("base64url");
    pendingStates.set(state, now + 10 * 60 * 1000);
    response.setHeader("Set-Cookie", `${stateCookie}=${state}; ${cookieOptions(600)}`);
    const authorize = new URL("https://www.strava.com/oauth/authorize");
    authorize.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      approval_prompt: "auto",
      scope: "activity:read_all",
      state
    }).toString();
    response.writeHead(302, { Location: authorize.toString(), "Cache-Control": "no-store" });
    response.end();
    return;
  }

  if (url.pathname === "/api/strava/callback" && request.method === "GET") {
    const state = url.searchParams.get("state");
    const stateCookieValue = readCookies(request.headers.cookie)[stateCookie];
    const stateExpiresAt = state && pendingStates.get(state);
    if (!state || state !== stateCookieValue || !stateExpiresAt || stateExpiresAt < Date.now()) {
      if (state) pendingStates.delete(state);
      sendRedirect(response, "/?strava=error", true);
      return;
    }
    pendingStates.delete(state);
    if (url.searchParams.get("error")) {
      sendRedirect(response, "/?strava=denied", true);
      return;
    }
    const code = url.searchParams.get("code");
    if (!code || !isConfigured()) {
      sendRedirect(response, "/?strava=error", true);
      return;
    }
    try {
      const token = await postStravaForm({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code"
      });
      if (!token.access_token || !token.refresh_token || !Number.isFinite(token.expires_at)) {
        throw new Error("Strava returned an incomplete token");
      }
      const scopes = String(token.scope || url.searchParams.get("scope") || "").split(/[,\s]+/);
      if (!scopes.includes("activity:read_all") && !scopes.includes("activity:read")) {
        sendRedirect(response, "/?strava=scope", true);
        return;
      }
      const id = crypto.randomBytes(32).toString("base64url");
      sessions.set(id, {
        accessToken: token.access_token,
        refreshToken: token.refresh_token,
        expiresAt: token.expires_at,
        lastUsedAt: Date.now()
      });
      response.setHeader("Set-Cookie", [
        `${sessionCookie}=${id}; ${cookieOptions(sessionMaxAgeSeconds)}`,
        `${stateCookie}=; ${cookieOptions(0)}`
      ]);
      sendRedirect(response, "/?strava=connected");
    } catch (error) {
      console.error("Strava OAuth exchange failed:", error.message);
      sendRedirect(response, "/?strava=error", true);
    }
    return;
  }

  if (url.pathname === "/api/strava/activities" && request.method === "GET") {
    const session = getSession(request);
    if (!session) {
      sendJson(response, 401, { error: "Connect Strava again to sync activities." });
      return;
    }
    const after = Number(url.searchParams.get("after"));
    const page = Number(url.searchParams.get("page"));
    if (!Number.isSafeInteger(after) || after < 0 || !Number.isSafeInteger(page) || page < 1 || page > 10) {
      sendJson(response, 400, { error: "The activity sync cursor is invalid." });
      return;
    }
    try {
      const accessToken = await getAccessToken(session);
      const apiUrl = new URL("https://www.strava.com/api/v3/athlete/activities");
      apiUrl.search = new URLSearchParams({ after: String(after), page: String(page), per_page: "200" }).toString();
      const upstream = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(20000)
      });
      if (upstream.status === 401) {
        const id = readCookies(request.headers.cookie)[sessionCookie];
        sessions.delete(id);
        response.setHeader("Set-Cookie", `${sessionCookie}=; ${cookieOptions(0)}`);
        sendJson(response, 401, { error: "Strava authorization expired. Connect again to continue syncing." });
        return;
      }
      if (!upstream.ok) {
        sendJson(response, 502, { error: `Strava activity request failed (HTTP ${upstream.status}).` });
        return;
      }
      const activities = await upstream.json();
      if (!Array.isArray(activities)) throw new Error("Strava returned an invalid activity list");
      sendJson(response, 200, {
        activities: activities.map(activity => ({
          id: String(activity.id),
          sportType: String(activity.sport_type || activity.type || ""),
          summaryPolyline: typeof activity.map?.summary_polyline === "string" ? activity.map.summary_polyline : ""
        })),
        hasMore: activities.length === 200
      });
    } catch (error) {
      console.error("Strava activity sync failed:", error.message);
      sendJson(response, error.status === 401 ? 401 : 502, {
        error: error.status === 401
          ? "Strava authorization expired. Connect again to continue syncing."
          : "Could not sync Strava activities. Try again shortly."
      });
    }
    return;
  }

  if (url.pathname === "/api/strava/disconnect" && request.method === "POST") {
    const origin = request.headers.origin;
    if (origin && new URL(origin).origin !== appOrigin) {
      sendJson(response, 403, { error: "Cross-origin disconnect requests are not allowed." });
      return;
    }
    const id = readCookies(request.headers.cookie)[sessionCookie];
    if (id) sessions.delete(id);
    response.setHeader("Set-Cookie", `${sessionCookie}=; ${cookieOptions(0)}`);
    sendJson(response, 200, { connected: false });
    return;
  }

  sendJson(response, 404, { error: "Strava endpoint not found." });
}

function serveStatic(request, response, pathname) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400);
    response.end("Invalid path");
    return;
  }
  const relativePath = decodedPath === "/" ? "index.html" : decodedPath.replace(/^\/+/, "");
  if (relativePath.split(/[\\/]/).some(part => !part || part.startsWith("."))) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  fs.stat(filePath, (statError, stat) => {
    if (statError || !stat.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    fs.readFile(filePath, (readError, contents) => {
      if (readError) {
        response.writeHead(500);
        response.end("Could not read the requested file");
        return;
      }
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Length": contents.length,
        "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff"
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    });
  });
}

const server = http.createServer((request, response) => {
  let url;
  try {
    url = new URL(request.url, appOrigin);
  } catch {
    response.writeHead(400);
    response.end("Invalid request URL");
    return;
  }
  if (url.pathname.startsWith("/api/strava/")) {
    handleStravaApi(request, response, url).catch(error => {
      console.error("Strava request failed:", error.message);
      if (!response.headersSent) sendJson(response, 500, { error: "Strava request failed." });
      else response.end();
    });
    return;
  }
  serveStatic(request, response, url.pathname);
});

server.listen(port, process.env.HOST || "0.0.0.0", () => {
  console.log(`OpenPace server listening at ${appOrigin}`);
});
