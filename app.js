const form = document.getElementById("lookupForm");
const input = document.getElementById("username");
const submitBtn = document.getElementById("submitBtn");
const result = document.getElementById("result");

const API_ENDPOINT = "/api/lookup"; // point this at your backend

function sanitizeUsername(raw) {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

function isValidUsername(name) {
  return /^[a-z0-9._]{1,30}$/.test(name);
}

function renderLoading() {
  result.innerHTML = '<div class="spinner" role="status" aria-label="Loading"></div>';
}

function renderError(message) {
  const el = document.createElement("div");
  el.className = "result__error";
  el.textContent = message;
  result.replaceChildren(el);
}

function renderEmpty() {
  const el = document.createElement("div");
  el.className = "result__empty";
  el.textContent = "No lookup yet.";
  result.replaceChildren(el);
}

function renderProfile(data) {
  const card = document.createElement("div");
  card.className = "result__card";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = (data.username || "?").charAt(0).toUpperCase();

  const body = document.createElement("div");
  body.className = "card__body";

  const name = document.createElement("p");
  name.className = "card__name";
  name.textContent = "@" + data.username;

  const status = document.createElement("p");
  status.className = "card__status " + (data.private ? "is-error" : "is-ok");
  status.textContent = data.private
    ? "Private account — no public data"
    : "Public account — data available";

  body.append(name, status);
  card.append(avatar, body);
  result.replaceChildren(card);
}

async function lookup(username) {
  const res = await fetch(`${API_ENDPOINT}?user=${encodeURIComponent(username)}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Lookup failed (${res.status})`);
  }
  return res.json();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = sanitizeUsername(input.value);
  if (!isValidUsername(username)) {
    renderError("Invalid username format.");
    return;
  }

  submitBtn.disabled = true;
  renderLoading();

  try {
    const data = await lookup(username);
    renderProfile({ username, private: !!data.private, ...data });
  } catch (err) {
    renderError(err.message || "Something went wrong.");
  } finally {
    submitBtn.disabled = false;
  }
});

input.addEventListener("input", () => {
  if (result.querySelector(".result__error")) renderEmpty();
});
