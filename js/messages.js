import { auth, db, storage } from "./firebase.js";

import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

const $ = (id) => document.getElementById(id);

let messageListener = null;
let activeServerId = null;
let activeChannelId = null;

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// ------------------------------------
// START CHANNEL LISTENER
// ------------------------------------

export function loadMessages(serverId, channelId) {
    if (messageListener) {
        messageListener();
        messageListener = null;
    }

    activeServerId = serverId;
    activeChannelId = channelId;

    const list = $("messagesList");

    if (!list) return;

    list.innerHTML = "";

    const messagesRef = collection(
        db,
        "servers",
        serverId,
        "channels",
        channelId,
        "messages"
    );

    const messagesQuery = query(
        messagesRef,
        orderBy("createdAt", "asc")
    );

    messageListener = onSnapshot(messagesQuery, (snapshot) => {
        list.innerHTML = "";

        snapshot.forEach((messageDoc) => {
            renderMessage(messageDoc.data(), messageDoc.id);
        });

        list.scrollTop = list.scrollHeight;
    }, (error) => {
        console.error("Message listener error:", error);
        showToast("Unable to load messages.");
    });
}

// ------------------------------------
// RENDER MESSAGE
// ------------------------------------

function renderMessage(message, messageId) {
    const list = $("messagesList");

    if (!list) return;

    const row = document.createElement("article");
    row.className = "message";
    row.dataset.messageId = messageId;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";

    if (message.avatar) {
        const image = document.createElement("img");
        image.src = message.avatar;
        image.alt = "";
        avatar.appendChild(image);
    } else {
        avatar.textContent = (message.username || "?")
            .slice(0, 1)
            .toUpperCase();
    }

    const content = document.createElement("div");
    content.className = "message-content";

    const header = document.createElement("div");
    header.className = "message-header";

    const username = document.createElement("strong");
    username.className = "message-username";
    username.textContent = message.username || "Unknown user";

    const time = document.createElement("time");
    time.className = "message-time";

    if (message.createdAt?.toDate) {
        time.textContent = message.createdAt.toDate().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    header.append(username, time);

    const text = document.createElement("p");
    text.className = "message-text";
    text.textContent = message.text || "";

    content.append(header);

    if (message.text) {
        content.append(text);
    }

    if (message.attachment?.url) {
        const attachment = document.createElement("a");

        attachment.href = message.attachment.url;
        attachment.target = "_blank";
        attachment.rel = "noopener noreferrer";
        attachment.className = "message-attachment";
        attachment.textContent = "📎 " + message.attachment.name;

        content.append(attachment);
    }

    row.append(avatar, content);
    list.appendChild(row);
}

// ------------------------------------
// SEND MESSAGE
// ------------------------------------

export async function sendMessage(text, attachment = null) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in.");
    }

    if (!activeServerId || !activeChannelId) {
        throw new Error("Select a channel first.");
    }

    const cleanText = text.trim();

    if (!cleanText && !attachment) {
        return;
    }

    if (cleanText.length > 2000) {
        throw new Error("Messages cannot exceed 2,000 characters.");
    }

    const userSnapshot = await getDoc(
        doc(db, "users", auth.currentUser.uid)
    );

    const user = userSnapshot.exists() ? userSnapshot.data() : {};

    await addDoc(
        collection(
            db,
            "servers",
            activeServerId,
            "channels",
            activeChannelId,
            "messages"
        ),
        {
            uid: auth.currentUser.uid,
            username: user.displayName || user.username || "User",
            avatar: user.avatar || "",
            text: cleanText,
            attachment,
            createdAt: serverTimestamp()
        }
    );
}

// ------------------------------------
// UPLOAD ATTACHMENT
// ------------------------------------

export async function uploadAttachment(file) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in.");
    }

    if (!activeServerId || !activeChannelId) {
        throw new Error("Select a channel first.");
    }

    if (!file) {
        throw new Error("Choose a file first.");
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Files must be 10 MB or smaller.");
    }

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/gif",
        "image/webp",
        "application/pdf",
        "text/plain"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("This file type is not supported.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    const filePath =
        `chat-uploads/${activeServerId}/${activeChannelId}/${auth.currentUser.uid}/${Date.now()}_${safeName}`;

    const fileRef = ref(storage, filePath);

    await uploadBytes(fileRef, file, {
        contentType: file.type
    });

    const url = await getDownloadURL(fileRef);

    return {
        name: file.name,
        url,
        type: file.type,
        size: file.size,
        path: filePath
    };
}

// ------------------------------------
// CONNECT MESSAGE FORM
// ------------------------------------

export function setupMessageForm() {
    const form = $("messageForm");
    const input = $("messageInput");
    const fileInput = $("fileInput");
    const uploadButton = $("uploadButton");

    if (!form || !input) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const text = input.value;
        const button = $("sendButton");

        if (button) button.disabled = true;

        try {
            await sendMessage(text);
            input.value = "";
        } catch (error) {
            console.error(error);
            showToast(error.message || "Message could not be sent.");
        } finally {
            if (button) button.disabled = false;
            input.focus();
        }
    });

    if (uploadButton && fileInput) {
        uploadButton.addEventListener("click", () => {
            fileInput.click();
        });

        fileInput.addEventListener("change", async () => {
            const file = fileInput.files?.[0];

            if (!file) return;

            try {
                const attachment = await uploadAttachment(file);
                await sendMessage("", attachment);
                showToast("File uploaded successfully.");
            } catch (error) {
                console.error(error);
                showToast(error.message || "Upload failed.");
            } finally {
                fileInput.value = "";
            }
        });
    }
}

// ------------------------------------
// CHANNEL CHANGE LISTENER
// ------------------------------------

window.addEventListener("f3gz:channelChanged", (event) => {
    const { serverId, channelId } = event.detail;

    loadMessages(serverId, channelId);
});

// ------------------------------------
// TOAST NOTIFICATIONS
// ------------------------------------

function showToast(message) {
    const container = $("toastContainer");

    if (!container) {
        console.log(message);
        return;
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}
