import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { firebaseConfig } from "./firebase.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);

const fields = [
  "username",
  "displayName",
  "bio",
  "avatarUrl",
  "bannerUrl",
  "backgroundUrl",
  "theme",
  "particle"
];

const dialog = $("authDialog");

let currentUser = null;
let viewingPublic = false;

function setMessage(text, kind = "") {
  $("message").textContent = text;
  $("message").className = "message " + kind;
}

function setAuthMessage(text, kind = "") {
  $("authMessage").textContent = text;
  $("authMessage").className = "message " + kind;
}

function cleanUsername(value) {
  return value.trim().toLowerCase();
}

function validUsername(value) {
  return /^[a-z0-9_]{3,20}$/.test(value);
}

function safeUrl(value) {
  if (!value) return "";

  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function getFormData() {
  return {
    username: cleanUsername($("username").value),

    displayName: $("displayName").value.trim().slice(0, 32),

    bio: $("bio").value.trim().slice(0, 160),

    avatarUrl: safeUrl($("avatarUrl").value.trim()),

    bannerUrl: safeUrl($("bannerUrl").value.trim()),

    backgroundUrl: safeUrl($("backgroundUrl").value.trim()),

    theme: $("theme").value,

    particle: $("particle").value
  };
}

function renderPreview(data = getFormData()) {

  $("previewName").textContent =
    data.displayName || "Your Name";

  $("previewUsername").textContent =
    "@" + (data.username || "yourname");

  $("previewBio").textContent =
    data.bio || "Your bio will appear here. Make it yours.";

  $("previewSlug").textContent =
    data.username || "yourname";

  $("previewParticle").textContent =
    "✦ " + (data.particle || "stars").toUpperCase();

  $("previewAvatar").src =
    data.avatarUrl ||
    "https://api.dicebear.com/9.x/shapes/svg?seed=orbit";

  $("previewBanner").style.backgroundImage =
    data.bannerUrl ? `url("${data.bannerUrl}")` : "";

  $("profileCard").className =
    "profile-card panel theme-" + (data.theme || "mint");

  document.body.style.backgroundImage =
    data.backgroundUrl
      ? `linear-gradient(rgba(8,11,16,.84),rgba(8,11,16,.94)),url("${data.backgroundUrl}")`
      : "";

  $("profileLink").value = data.username
    ? `${location.origin}${location.pathname}?u=${encodeURIComponent(data.username)}`
    : "Choose a username to preview your link";

  startParticles(data.particle || "stars");
}

function fillForm(data) {

  for (const key of fields) {
    if ($(key)) {
      $(key).value =
        data?.[key] ??
        (key === "theme" ? "mint" :
         key === "particle" ? "stars" : "");
    }
  }

  renderPreview(data || getFormData());
}

function openAuth() {
  dialog.showModal();
}

// AUTHENTICATION

$("openAuth").addEventListener("click", openAuth);

$("heroCreate").addEventListener("click", () => {
  currentUser
    ? $("username").focus()
    : openAuth();
});

$("signOut").addEventListener("click", async () => {
  await signOut(auth);
  setMessage("Signed out.");
});

$("loginBtn").addEventListener("click", async () => {

  try {

    await signInWithEmailAndPassword(
      auth,
      $("authEmail").value.trim(),
      $("authPassword").value
    );

    setAuthMessage("Signed in successfully.", "success");

    dialog.close();

  } catch (error) {

    setAuthMessage(friendlyError(error), "error");

  }
});

$("registerBtn").addEventListener("click", async () => {

  try {

    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;

    if (password.length < 6) {
      throw new Error("Use a password with at least 6 characters.");
    }

    await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    setAuthMessage("Account created.", "success");

    dialog.close();

  } catch (error) {

    setAuthMessage(friendlyError(error), "error");

  }
});

// LIVE PROFILE PREVIEW

for (const key of fields) {
  $(key).addEventListener("input", () => renderPreview());
}

$("saveProfile").addEventListener("click", saveProfile);

$("copyLink").addEventListener("click", async () => {

  const link = $("profileLink").value;

  if (!link.startsWith("http")) {
    return setMessage(
      "Choose a username and save your profile first.",
      "error"
    );
  }

  try {

    await navigator.clipboard.writeText(link);

    setMessage("Profile link copied!", "success");

  } catch {

    setMessage(
      "Copy isn't available here. Copy the link from the field.",
      "error"
    );

  }
});

// PROFILE LOOKUP

$("lookupForm").addEventListener("submit", event => {

  event.preventDefault();

  const name = cleanUsername($("lookupUsername").value);

  if (!validUsername(name)) {
    return alert(
      "Enter a username with 3–20 letters, numbers, or underscores."
    );
  }

  location.href =
    `${location.pathname}?u=${encodeURIComponent(name)}`;

});

// DEMO PROFILE

$("browseDemo").addEventListener("click", () => {

  fillForm({
    username: "starlight",
    displayName: "Starlight",
    bio: "Collecting little moments from across the universe. ✦",
    avatarUrl: "https://api.dicebear.com/9.x/shapes/svg?seed=starlight",
    bannerUrl: "",
    backgroundUrl: "",
    theme: "violet",
    particle: "stars"
  });

  setMessage("Sample profile loaded. Sign in to save your own.");

});

// SAVE PROFILE

async function saveProfile() {

  if (!currentUser) {

    setMessage("Sign in before saving your profile.", "error");

    openAuth();

    return;
  }

  const data = getFormData();

  if (!validUsername(data.username)) {
    return setMessage(
      "Username must be 3–20 characters: letters, numbers, or underscores.",
      "error"
    );
  }

  if (!data.displayName) {
    return setMessage("Add a display name first.", "error");
  }

  if (
    ($("avatarUrl").value && !data.avatarUrl) ||
    ($("bannerUrl").value && !data.bannerUrl) ||
    ($("backgroundUrl").value && !data.backgroundUrl)
  ) {
    return setMessage(
      "Image fields must contain valid HTTP or HTTPS links.",
      "error"
    );
  }

  try {

    const profileRef = doc(db, "profiles", data.username);

    await runTransaction(db, async transaction => {

      const existing = await transaction.get(profileRef);

      if (
        existing.exists() &&
        existing.data().uid !== currentUser.uid
      ) {
        throw new Error(
          "That username is already taken. Try another one."
        );
      }

      transaction.set(profileRef, {

        ...data,

        uid: currentUser.uid,

        createdAt: existing.exists()
          ? existing.data().createdAt
          : serverTimestamp(),

        updatedAt: serverTimestamp()

      });

    });

    $("profileLink").value =
      `${location.origin}${location.pathname}?u=${encodeURIComponent(data.username)}`;

    setMessage(
      "Profile saved! Your public link is ready to share.",
      "success"
    );

  } catch (error) {

    setMessage(friendlyError(error), "error");

  }

}

// LOAD PUBLIC PROFILE

async function loadPublicProfile(username) {

  if (!validUsername(username)) {
    return setMessage("That username doesn't look valid.", "error");
  }

  try {

    const snapshot = await getDoc(
      doc(db, "profiles", username)
    );

    if (!snapshot.exists()) {
      return setMessage(
        "We couldn't find that profile yet.",
        "error"
      );
    }

    const data = snapshot.data();

    fillForm(data);

    for (const key of fields) {
      $(key).disabled = true;
    }

    $("saveProfile").classList.add("hidden");
    $("copyLink").classList.add("hidden");
    $("openAuth").classList.add("hidden");
    $("signOut").classList.add("hidden");

    $("authStatus").textContent = "Public profile";

    $("message").textContent =
      "Viewing @" + data.username + " on ORBIT.";

    $("profileLink").value = location.href;

    viewingPublic = true;

  } catch (error) {

    setMessage(friendlyError(error), "error");

  }

}

// ERROR HANDLING

function friendlyError(error) {

  const code = error?.code || "";

  if (code.includes("auth/email-already-in-use")) {
    return "That email already has an account. Try signing in.";
  }

  if (code.includes("auth/invalid-credential")) {
    return "Email or password is incorrect.";
  }

  if (code.includes("auth/weak-password")) {
    return "Choose a stronger password.";
  }

  if (code.includes("auth/invalid-email")) {
    return "Enter a valid email address.";
  }

  if (code.includes("permission-denied")) {
    return "Firestore blocked this action. Check your published rules.";
  }

  return error?.message || "Something went wrong. Please try again.";
}

// AUTH STATE

onAuthStateChanged(auth, user => {

  currentUser = user;

  if (viewingPublic) return;

  $("authStatus").textContent =
    user ? "Signed in" : "Not signed in";

  $("openAuth").classList.toggle("hidden", !!user);

  $("signOut").classList.toggle("hidden", !user);

  if (user) {

    setMessage(
      "Signed in. Choose a username and save your profile."
    );

  } else {

    setMessage(
      "Sign in to save your profile. You can preview changes on the right."
    );

  }

});

// INITIAL PAGE

const params = new URLSearchParams(location.search);

const publicUsername =
  cleanUsername(params.get("u") || "");

if (publicUsername) {
  loadPublicProfile(publicUsername);
} else {
  renderPreview();
}

// PARTICLE EFFECTS

let particleFrame = 0;
let particles = [];

const canvas = $("particleCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {

  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;

  ctx.setTransform(
    devicePixelRatio,
    0,
    0,
    devicePixelRatio,
    0,
    0
  );

}

addEventListener("resize", resizeCanvas);

resizeCanvas();

function startParticles(type) {

  particles = [];

  if (type === "none") return;

  const count = Math.min(65, Math.floor(innerWidth / 9));

  for (let i = 0; i < count; i++) {

    particles.push({

      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 2 + 0.6,
      s: Math.random() * 0.55 + 0.15,
      a: Math.random() * 0.55 + 0.2

    });

  }

  if (!particleFrame) {
    animateParticles();
  }

}

function animateParticles() {

  ctx.clearRect(0, 0, innerWidth, innerHeight);

  const type = $("particle")?.value || "stars";

  for (const p of particles) {

    ctx.globalAlpha = p.a;

    if (type === "bubbles") {

      ctx.strokeStyle = "#8beed0";

      ctx.beginPath();

      ctx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);

      ctx.stroke();

    } else {

      ctx.fillStyle =
        type === "embers" ? "#ffb17a" :
        type === "snow" ? "#e9f5ff" :
        "#a5f8dc";

      ctx.beginPath();

      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

      ctx.fill();

    }

    p.y += p.s * (type === "snow" ? 1.8 : 1);

    p.x += Math.sin(p.y / 35) * 0.25;

    if (p.y > innerHeight + 5) {

      p.y = -5;
      p.x = Math.random() * innerWidth;

    }

  }

  ctx.globalAlpha = 1;

  particleFrame = requestAnimationFrame(animateParticles);

}
