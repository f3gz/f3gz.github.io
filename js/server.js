import { db, auth } from "./firebase.js";

import {
    collection,
    doc,
    addDoc,
    setDoc,
    getDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = (id) => document.getElementById(id);

let activeServerId = null;
let activeChannelId = null;
let channelListener = null;

// ------------------------------------
// CREATE SERVER
// ------------------------------------

export async function createServer(name) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in.");
    }

    const cleanName = name.trim();

    if (cleanName.length < 2 || cleanName.length > 40) {
        throw new Error("Server name must be 2–40 characters.");
    }

    const serverRef = await addDoc(collection(db, "servers"), {
        name: cleanName,
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp()
    });

    await setDoc(
        doc(db, "servers", serverRef.id, "members", auth.currentUser.uid),
        {
            uid: auth.currentUser.uid,
            role: "owner",
            joinedAt: serverTimestamp()
        }
    );

    const generalRef = await addDoc(
        collection(db, "servers", serverRef.id, "channels"),
        {
            name: "general",
            type: "text",
            createdAt: serverTimestamp(),
            createdBy: auth.currentUser.uid
        }
    );

    return {
        id: serverRef.id,
        channelId: generalRef.id
    };
}

// ------------------------------------
// LOAD USER SERVERS
// ------------------------------------

export function loadServers() {
    if (!auth.currentUser) return () => {};

    const list = $("serverList");

    const membershipQuery = collection(
        db,
        "users",
        auth.currentUser.uid,
        "servers"
    );

    return onSnapshot(membershipQuery, async (snapshot) => {
        if (!list) return;

        list.innerHTML = "";

        for (const membership of snapshot.docs) {
            const serverId = membership.id;

            const serverSnapshot = await getDoc(
                doc(db, "servers", serverId)
            );

            if (!serverSnapshot.exists()) continue;

            const server = serverSnapshot.data();

            const button = document.createElement("button");
            button.className = "server-icon";
            button.type = "button";
            button.title = server.name;
            button.textContent = server.name.slice(0, 2).toUpperCase();

            button.addEventListener("click", () => {
                openServer(serverId, server.name);
            });

            list.appendChild(button);
        }
    });
}

// ------------------------------------
// JOIN SERVER
// ------------------------------------

export async function joinServer(serverId) {
    if (!auth.currentUser) {
        throw new Error("You must be logged in.");
    }

    const serverRef = doc(db, "servers", serverId);
    const serverSnapshot = await getDoc(serverRef);

    if (!serverSnapshot.exists()) {
        throw new Error("Server not found.");
    }

    await setDoc(
        doc(db, "servers", serverId, "members", auth.currentUser.uid),
        {
            uid: auth.currentUser.uid,
            role: "member",
            joinedAt: serverTimestamp()
        }
    );

    await setDoc(
        doc(db, "users", auth.currentUser.uid, "servers", serverId),
        {
            serverId,
            joinedAt: serverTimestamp()
        }
    );
}

// ------------------------------------
// OPEN SERVER
// ------------------------------------

export async function openServer(serverId, serverName) {
    activeServerId = serverId;
    activeChannelId = null;

    const title = $("currentServerName");

    if (title) title.textContent = serverName;

    await loadChannels(serverId);
}

// ------------------------------------
// CREATE CHANNEL
// ------------------------------------

export async function createChannel(name) {
    if (!auth.currentUser || !activeServerId) {
        throw new Error("Select a server first.");
    }

    const cleanName = name.trim().toLowerCase();

    if (!/^[a-z0-9-]{2,30}$/.test(cleanName)) {
        throw new Error("Use 2–30 letters, numbers or hyphens.");
    }

    const memberSnapshot = await getDoc(
        doc(db, "servers", activeServerId, "members", auth.currentUser.uid)
    );

    if (!memberSnapshot.exists()) {
        throw new Error("You are not a member of this server.");
    }

    const channelRef = await addDoc(
        collection(db, "servers", activeServerId, "channels"),
        {
            name: cleanName,
            type: "text",
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp()
        }
    );

    return channelRef.id;
}

// ------------------------------------
// LOAD CHANNELS
// ------------------------------------

export async function loadChannels(serverId) {
    if (channelListener) {
        channelListener();
        channelListener = null;
    }

    const list = $("channelList");

    if (!list) return;

    const channelsQuery = query(
        collection(db, "servers", serverId, "channels"),
        orderBy("createdAt", "asc")
    );

    channelListener = onSnapshot(channelsQuery, (snapshot) => {
        list.innerHTML = "";

        snapshot.forEach((channelDoc) => {
            const channel = channelDoc.data();

            const button = document.createElement("button");
            button.className = "channel-item";
            button.type = "button";

            const icon = document.createElement("span");
            icon.textContent = "#";

            const label = document.createElement("span");
            label.textContent = channel.name;

            button.append(icon, label);

            button.addEventListener("click", () => {
                selectChannel(channelDoc.id, channel.name);
            });

            list.appendChild(button);
        });

        if (!activeChannelId && !snapshot.empty) {
            const first = snapshot.docs[0];

            selectChannel(first.id, first.data().name);
        }
    });
}

// ------------------------------------
// SELECT CHANNEL
// ------------------------------------

export function selectChannel(channelId, channelName) {
    activeChannelId = channelId;

    const title = $("currentChannelName");

    if (title) title.textContent = channelName;

    document.querySelectorAll(".channel-item").forEach((button) => {
        button.classList.remove("active");

        if (button.textContent.includes(channelName)) {
            button.classList.add("active");
        }
    });

    window.dispatchEvent(
        new CustomEvent("f3gz:channelChanged", {
            detail: {
                serverId: activeServerId,
                channelId,
                channelName
            }
        })
    );
}

// ------------------------------------
// GET CURRENT SERVER / CHANNEL
// ------------------------------------

export function getActiveServerId() {
    return activeServerId;
}

export function getActiveChannelId() {
    return activeChannelId;
      }
