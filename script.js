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
  setDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

let currentUser = null;
let isLogin = false;

const views = ["homeView", "authView", "editorView", "publicView"];

function showView(id) {
  views.forEach(view => $(view).classList.add("hidden"));
  $(id).classList.remove("hidden");
}

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function setImage(element, url) {
  const safe = safeHttpUrl(url);
  if (safe) element.src = safe;
  else element.removeAttribute("src");
}

function readForm() {
  return {
    username: $("username").value.trim().toLowerCase(),
    displayName: $("displayName").value.trim(),
    bio: $("bio").value.trim(),
    avatarUrl: safeHttpUrl($("avatarUrl").value.trim()),
    bannerUrl: safeHttpUrl($("bannerUrl").value.trim()),
    backgroundUrl: safeHttpUrl($("backgroundUrl").value.trim()),
    accent: $("accent").value,
    theme: $("theme").value,
    particleEffect: $("particleEffect").value,
    links: {
      Discord: safeHttpUrl($("discord").value.trim()),
      YouTube: safeHttpUrl($("youtube").value.trim()),
      TikTok: safeHttpUrl($("tiktok").value.trim()),
      Instagram: safeHttpUrl($("instagram").value.trim())
    }
  };
}

function renderLinks(container, links = {}) {
  container.replaceChildren();

  Object.entries(links).forEach(([name, url]) => {
    const safe = safeHttpUrl(url);
    if (!safe) return;

    const a = document.createElement("a");
    a.href = safe;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = name;
    container.appendChild(a);
  });
}

function renderPreview() {
  const data = readForm();

  $("previewName").textContent = data.displayName || data.username || "Your name";
  $("previewBio").textContent = data.bio || "Your bio will appear here.";
  $("preview").style.setProperty("--accent", data.accent);
  $("previewBanner").style.backgroundImage = data.bannerUrl
    ? `url("${data.bannerUrl}")`
    : "";
  setImage($("previewAvatar"), data.avatarUrl);
  renderLinks($("previewLinks"), data.links);

  document.documentElement.style.setProperty("--accent", data.accent);
  document.body.dataset.theme = data.theme;

  if (data.backgroundUrl) {
    document.body.style.backgroundImage =
      `linear-gradient(rgba(8,10,18,.78),rgba(8,10,18,.9)),url("${data.backgroundUrl}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundAttachment = "fixed";
  } else {
    document.body.style.backgroundImage = "";
  }
}

document.querySelectorAll("#editorView input, #editorView textarea, #editorView select")
  .forEach(element => element.addEventListener("input", renderPreview));

$("getStarted").onclick = () => {
  if (currentUser) showView("editorView");
  else {
    isLogin = false;
    updateAuthText();
    showView("authView");
  }
};

$("loginBtn").onclick = () => {
  isLogin = true;
  updateAuthText();
  showView("authView");
};

$("backHome").onclick = () => showView("homeView");
$("homeBtn").onclick = () => {
  history.pushState({}, "", location.pathname);
  showView("homeView");
};

function updateAuthText() {
  $("authTitle").textContent = isLogin ? "Welcome back" : "Create account";
  $("authSubmit").textContent = isLogin ? "Login" : "Create account";
  $("switchAuth").textContent = isLogin
    ? "Need an account? Sign up"
    : "Already have an account? Login";
}

$("switchAuth").onclick = () => {
  isLogin = !isLogin;
  updateAuthText();
  $("authMessage").textContent = "";
};

$("authSubmit").onclick = async () => {
  const email = $("email").value.trim();
  const password = $("password").value;

  $("authMessage").textContent = "Please wait...";

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      await createUserWithEmailAndPassword(auth, email, password);
    }
    $("authMessage").textContent = "";
    showView("editorView");
  } catch (error) {
    $("authMessage").textContent = error.message;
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

  if (user) {
    showView("editorView");
  }
});

$("saveProfile").onclick = async () => {
  if (!currentUser) return;

  const data = readForm();

  if (!/^[a-z0-9_]{3,20}$/.test(data.username)) {
    $("saveMessage").textContent =
      "Username must be 3–20 characters using lowercase letters, numbers or underscores.";
    return;
  }

  if (!data.displayName) {
    $("saveMessage").textContent = "Enter a display name.";
    return;
  }

  $("saveMessage").textContent = "Saving...";

  try {
    const profileRef = doc(db, "profiles", data.username);

    await runTransaction(db, async transaction => {
      const existing = await transaction.get(profileRef);

      if (existing.exists() && existing.data().uid !== currentUser.uid) {
        throw new Error("That username is already taken.");
      }

      const oldCreatedAt = existing.exists()
        ? existing.data().createdAt
        : serverTimestamp();

      transaction.set(profileRef, {
        ...data,
        uid: currentUser.uid,
        createdAt: oldCreatedAt,
        updatedAt: serverTimestamp()
      });
    });

    $("saveMessage").textContent = "Profile saved successfully!";
  } catch (error) {
    $("saveMessage").textContent = error.message;
  }
};

$("visitBtn").onclick = () => {
  const username = $("searchUsername").value.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    alert("Enter a valid username.");
    return;
  }
  location.href = `?u=${encodeURIComponent(username)}`;
};

$("copyProfileLink").onclick = async () => {
  const username = $("username").value.trim().toLowerCase();

  if (!username) {
    alert("Enter your username first.");
    return;
  }

  const url = new URL(location.href);
  url.search = `?u=${encodeURIComponent(username)}`;
  url.hash = "";

  try {
    await navigator.clipboard.writeText(url.href);
    $("saveMessage").textContent = "Profile link copied!";
  } catch {
    $("saveMessage").textContent = url.href;
  }
};

async function loadPublicProfile(username) {
  showView("publicView");

  try {
    const snapshot = await getDoc(doc(db, "profiles", username));

    if (!snapshot.exists()) {
      $("publicName").textContent = "Profile not found";
      $("publicUsername").textContent = "";
      $("publicBio").textContent = "This profile does not exist.";
      return;
    }

    const data = snapshot.data();

    $("publicName").textContent = data.displayName || username;
    $("publicUsername").textContent = "@" + username;
    $("publicBio").textContent = data.bio || "";
    setImage($("publicAvatar"), data.avatarUrl);

    $("publicBanner").style.backgroundImage = safeHttpUrl(data.bannerUrl)
      ? `url("${safeHttpUrl(data.bannerUrl)}")`
      : "";

    document.documentElement.style.setProperty("--accent", data.accent || "#8b5cf6");
    document.body.dataset.theme = data.theme || "dark";

    if (safeHttpUrl(data.backgroundUrl)) {
      document.body.style.backgroundImage =
        `linear-gradient(rgba(8,10,18,.65),rgba(8,10,18,.85)),url("${safeHttpUrl(data.backgroundUrl)}")`;
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundAttachment = "fixed";
    }

    renderLinks($("publicLinks"), data.links || {});
  } catch (error) {
    $("publicName").textContent = "Unable to load profile";
    $("publicBio").textContent = error.message;
  }
}

const usernameFromUrl = new URLSearchParams(location.search).get("u");

if (usernameFromUrl) {
  loadPublicProfile(usernameFromUrl.toLowerCase());
}

// Particle background
const canvas = $("particles");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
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

      p.y -= effect === "snow" ? -p.speed : p.speed;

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

updateAuthText();
renderPreview();
