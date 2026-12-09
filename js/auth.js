
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    setDoc,
    getDocs,
    collection,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Get an element safely
function element(id) {
    return document.getElementById(id);
}

// Display authentication errors
function showAuthError(message) {
    const error = element("authError");

    if (error) {
        error.textContent = message;
        error.style.display = "block";
    }
}

// Clear authentication errors
function clearAuthError() {
    const error = element("authError");

    if (error) {
        error.textContent = "";
        error.style.display = "none";
    }
}

// Check whether username is already registered
async function usernameExists(username) {
    const usernameQuery = query(
        collection(db, "users"),
        where("usernameLower", "==", username.toLowerCase())
    );

    const results = await getDocs(usernameQuery);

    return !results.empty;
}

// Register a new account
async function registerAccount(email, password, username) {
    const cleanUsername = username.trim();

    if (cleanUsername.length < 3 || cleanUsername.length > 20) {
        throw new Error("Username must be between 3 and 20 characters.");
    }

    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
        throw new Error("Username can only contain letters, numbers and underscores.");
    }

    if (password.length < 6) {
        throw new Error("Your password must contain at least 6 characters.");
    }

    if (await usernameExists(cleanUsername)) {
        throw new Error("That username is already taken.");
    }

    const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    await updateProfile(result.user, {
        displayName: cleanUsername
    });

    await setDoc(doc(db, "users", result.user.uid), {
        uid: result.user.uid,
        username: cleanUsername,
        usernameLower: cleanUsername.toLowerCase(),
        displayName: cleanUsername,
        email: email,
        bio: "",
        avatar: "",
        status: "online",
        createdAt: serverTimestamp()
    });

    return result.user;
}

// Login
async function loginAccount(email, password) {
    const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
}

// Set up the authentication screen
export function setupAuthForm() {
    const form = element("authForm");
    const switchButton = element("switchAuth");

    if (!form) {
        console.error("Authentication form not found.");
        return;
    }

    let isRegistering = true;

    function updateMode() {
        const title = element("authTitle");
        const subtitle = element("authSubtitle");
        const button = element("authButton");
        const usernameField = element("usernameField");
        const switchText = element("switchText");

        if (title) {
            title.textContent = isRegistering ? "Create your account" : "Welcome back";
        }

        if (subtitle) {
            subtitle.textContent = isRegistering
                ? "Join the F3GZ community."
                : "Sign in to continue.";
        }

        if (button) {
            button.textContent = isRegistering ? "Create Account" : "Login";
        }

        if (usernameField) {
            usernameField.style.display = isRegistering ? "block" : "none";
        }

        if (switchText) {
            switchText.textContent = isRegistering
                ? "Already have an account? "
                : "Don't have an account? ";
        }

        if (switchButton) {
            switchButton.textContent = isRegistering ? "Login" : "Register";
        }

        clearAuthError();
    }

    if (switchButton) {
        switchButton.addEventListener("click", () => {
            isRegistering = !isRegistering;
            updateMode();
        });
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        clearAuthError();

        const email = element("emailInput")?.value.trim();
        const password = element("passwordInput")?.value;
        const username = element("usernameInput")?.value.trim();

        const button = element("authButton");

        if (!email || !password) {
            showAuthError("Please enter your email and password.");
            return;
        }

        if (isRegistering && !username) {
            showAuthError("Please choose a username.");
            return;
        }

        if (button) {
            button.disabled = true;
            button.textContent = "Please wait...";
        }

        try {
            if (isRegistering) {
                await registerAccount(email, password, username);
            } else {
                await loginAccount(email, password);
            }
        } catch (error) {
            console.error("Authentication error:", error);

            const messages = {
                "auth/email-already-in-use": "An account already uses this email.",
                "auth/invalid-email": "Please enter a valid email address.",
                "auth/invalid-credential": "Incorrect email or password.",
                "auth/user-not-found": "No account was found with that email.",
                "auth/wrong-password": "Incorrect email or password.",
                "auth/weak-password": "Your password is too weak.",
                "auth/network-request-failed": "Network error. Check your connection.",
                "permission-denied": "Firebase permissions are not configured correctly."
            };

            showAuthError(
                messages[error.code] ||
                error.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            if (button) {
                button.disabled = false;
                button.textContent = isRegistering
                    ? "Create Account"
                    : "Login";
            }
        }
    });

    updateMode();
}

// Watch login state
export function watchAuth(callback) {
    return onAuthStateChanged(auth, callback);
}

// Logout
export async function logoutUser() {
    await signOut(auth);
}
