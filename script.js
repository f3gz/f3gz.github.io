import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

let currentUser = null;
let isLogin = false;

const views = [
  "homeView",
  "authView",
  "editorView",
  "publicView"
];

function showView(id) {
  views.forEach(view => $(view)?.classList.add("hidden"));
  $(id)?.classList.remove("hidden");
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

// AUTHENTICATION

function updateAuthText() {
  $("authTitle").textContent =
    isLogin ? "Welcome back" : "Create account";

  $("authSubmit").textContent =
    isLogin ? "Login" : "Create account";

  $("switchAuth").textContent =
    isLogin
      ? "Need an account? Sign up"
      : "Already have an account? Login";
}

$("getStarted").onclick = () => {
  isLogin = false;
  updateAuthText();
  showView("authView");
};

$("loginBtn").onclick = () => {
  isLogin = true;
  updateAuthText();
  showView("authView");
};

$("backHome").onclick = () => showView("homeView");

$("switchAuth").onclick = () => {
  isLogin = !isLogin;
  updateAuthText();
  $("authMessage").textContent = "";
};

$("authSubmit").onclick = async () => {
  const email = $("email").value.trim();
  const password = $("password").value;
  const button = $("authSubmit");
  const message = $("authMessage");

  if (!email || !password) {
    message.textContent = "Enter your email and password.";
    return;
  }

  button.disabled = true;
  button.textContent = "Please wait...";
  message.textContent = "";

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } else {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
    }

    message.textContent = "Account successful!";
    showView("editorView");

  } catch (error) {
    const errors = {
      "auth/email-already-in-use":
        "This email already has an account. Try logging in.",
      "auth/invalid-email":
        "Enter a valid email address.",
      "auth/weak-password":
        "Your password must be at least 6 characters.",
      "auth/user-not-found":
        "No account was found with that email.",
      "auth/wrong-password":
        "Incorrect password.",
      "auth/invalid-credential":
        "Incorrect email or password.",
      "auth/operation-not-allowed":
        "Email/Password login is not enabled in Firebase.",
      "auth/unauthorized-domain":
        "Your website domain is not authorized in Firebase."
    };

    message.textContent =
      errors[error.code] || error.message;

  } finally {
    button.disabled = false;
    updateAuthText();
  }
};

$("logoutBtn").onclick = async () => {
  await signOut(auth);
  showView("homeView");
};

onAuthStateChanged(auth, user => {
  currentUser = user;

  $("loginBtn").classList.toggle("hidden", !!user);
  $("logoutBtn").classList.toggle("hidden", !user);

  if (user && !new URLSearchParams(location.search).has("u")) {
    showView("editorView");
  }
});

// PROFILE DATA

function readForm() {
  return {
    username: $("username").value.trim().toLowerCase(),
    displayName: $("displayName").value.trim(),
    bio: $("bio").value.trim(),

    avatarUrl: safeUrl($("avatarUrl").value.trim()),
    bannerUrl: safeUrl($("bannerUrl").value.trim()),
    backgroundUrl: safeUrl($("backgroundUrl").value.trim()),

    accent: $("accent").value,
    theme: $("theme").value,
    particleEffect: $("particleEffect").value,

    links: {
      Discord: safeUrl($("discord").value.trim()),
      YouTube: safeUrl($("youtube").value.trim()),
      TikTok: safeUrl($("tiktok").value.trim()),
      Instagram: safeUrl($("instagram").value.trim())
    }
  };
}

function setImage(element, url) {
  const safe = safeUrl(url);

  if (safe) {
    element.src = safe;
  } else {
    element.removeAttribute("src");
  }
}

function renderLinks(container, links = {}) {
  container.replaceChildren();

  Object.entries(links).forEach(([name, url]) => {
    const safe = safeUrl(url);
    if (!safe) return;

    const link = document.createElement("a");

    link.href = safe;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = name;

    container.appendChild(link);
  });
}

// LIVE PREVIEW

function renderPreview() {
  const data = readForm();

  $("previewName").textContent =
    data.displayName || data.username || "Your name";

  $("previewBio").textContent =
    data.bio || "Your bio will appear here.";

  setImage($("previewAvatar"), data.avatarUrl);

  $("previewBanner").style.backgroundImage =
    data.bannerUrl ? `url("${data.bannerUrl}")` : "";

  renderLinks($("previewLinks"), data.links);

  document.documentElement.style.setProperty(
    "--accent",
    data.accent
  );

  document.body.dataset.theme = data.theme;

  document.body.style.backgroundImage =
    data.backgroundUrl
      ? `linear-gradient(rgba(8,10,18,.78),rgba(8,10,18,.9)),url("${data.backgroundUrl}")`
      : "";

  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundAttachment = "fixed";
}

document.querySelectorAll(
  "#editorView input, #editorView textarea, #editorView select"
).forEach(element => {
  element.addEventListener("input", renderPreview);
});

// SAVE PROFILE

$("saveProfile").onclick = async () => {
  if (!currentUser) {
    $("saveMessage").textContent = "Please log in first.";
    return;
  }

  const data = readForm();

  if (!/^[a-z0-9_]{3,20}$/.test(data.username)) {
    $("saveMessage").textContent =
      "Username must be 3–20 characters. Use letters, numbers or underscores.";
    return;
  }

  if (!data.displayName) {
    $("saveMessage").textContent =
      "Please enter a display name.";
    return;
  }

  $("saveMessage").textContent = "Saving profile...";

  try {
    const profileRef = doc(
      db,
      "profiles",
      data.username
    );

    await runTransaction(db, async transaction => {
      const existing = await transaction.get(profileRef);

      if (
        existing.exists() &&
        existing.data().uid !== currentUser.uid
      ) {
        throw new Error("That username is already taken.");
      }

      const createdAt = existing.exists()
        ? existing.data().createdAt
        : serverTimestamp();

      transaction.set(profileRef, {
        ...data,
        uid: currentUser.uid,
        createdAt,
        updatedAt: serverTimestamp()
      });
    });

    $("saveMessage").textContent =
      "Profile saved successfully!";

  } catch (error) {
    $("saveMessage").textContent = error.message;
  }
};

// VISIT PUBLIC PROFILE

$("visitBtn").onclick = () => {
  const username = $("searchUsername")
    .value.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    alert("Enter a valid username.");
    return;
  }

  location.href = "?u=" + encodeURIComponent(username);
};

async function loadPublicProfile(username) {
  showView("publicView");

  try {
    const snapshot = await getDoc(
      doc(db, "profiles", username)
    );

    if (!snapshot.exists()) {
      $("publicName").textContent = "Profile not found";
      $("publicUsername").textContent = "";
      $("publicBio").textContent =
        "This profile does not exist.";
      return;
    }

    const data = snapshot.data();

    $("publicName").textContent =
      data.displayName || username;

    $("publicUsername").textContent =
      "@" + username;

    $("publicBio").textContent =
      data.bio || "";

    setImage($("publicAvatar"), data.avatarUrl);

    const banner = safeUrl(data.bannerUrl);

    $("publicBanner").style.backgroundImage =
      banner ? `url("${banner}")` : "";

    document.documentElement.style.setProperty(
      "--accent",
      data.accent || "#8b5cf6"
    );

    document.body.dataset.theme =
      data.theme || "dark";

    const background = safeUrl(data.backgroundUrl);

    document.body.style.backgroundImage =
      background
        ? `linear-gradient(rgba(8,10,18,.65),rgba(8,10,18,.85)),url("${background}")`
        : "";

    renderLinks($("publicLinks"), data.links || {});

  } catch (error) {
    $("publicName").textContent = "Unable to load profile";
    $("publicBio").textContent = error.message;
  }
}

// COPY PROFILE LINK

$("copyProfileLink").onclick = async () => {
  const username = $("username")
    .value.trim().toLowerCase();

  if (!username) {
    alert("Enter your username first.");
    return;
  }

  const url = new URL(location.href);
  url.search = "?u=" + encodeURIComponent(username);
  url.hash = "";

  try {
    await navigator.clipboard.writeText(url.href);
    $("saveMessage").textContent = "Link copied!";
  } catch {
    $("saveMessage").textContent = url.href;
  }
};

// PARTICLES

const canvas = $("particles");
const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;

  ctx.setTransform(
    devicePixelRatio, 0,
    0, devicePixelRatio,
    0, 0
  );
}

function createParticles() {
  particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.6 + 0.2
  }));
}

function animateParticles() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  const effect = $("particleEffect")?.value || "stars";

  if (effect !== "none") {
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(190,170,255,.7)";
      ctx.fill();

      p.y += effect === "snow"
        ? p.speed
        : -p.speed;

      if (p.y > innerHeight) p.y = 0;
      if (p.y < 0) p.y = innerHeight;
    });
  }

  requestAnimationFrame(animateParticles);
}

resizeCanvas();
createParticles();
animateParticles();

window.addEventListener("resize", () => {
  resizeCanvas();
  createParticles();
});

// STARTUP

updateAuthText();
renderPreview();

const requestedUsername =
  new URLSearchParams(location.search).get("u");

if (requestedUsername) {
  loadPublicProfile(requestedUsername.toLowerCase());
}
