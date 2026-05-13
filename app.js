import { saveData, getUsersByRoom, getDeviceId } from "./api.js";

const roomIdInput = document.getElementById("roomId");
const userIdInput = document.getElementById("userId");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chat_messages = document.getElementById("chat_messages");

const myDeviceId = getDeviceId();

// ── AUTO-FETCH WHEN TYPING ────────────────────────────────────
roomIdInput.addEventListener("input", () => {
    const room_id = roomIdInput.value.trim();
    if (room_id) loadRoomMessages(room_id, true);
});

// ── SEND ON CLICK ─────────────────────────────────────────────
sendBtn.addEventListener("click", sendMessage);

// ── SEND ON ENTER KEY ─────────────────────────────────────────
messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault(); // Prevents cursor from moving to a new line
        sendMessage();
    }
});

function sendMessage() {
    const room_id = roomIdInput.value.trim();
    const user_id = userIdInput.value.trim() || "Guest";
    const msg = messageInput.value.trim();

    if (!room_id || !msg) return;

    saveData(room_id, user_id, msg)
        .then(() => {
            messageInput.value = "";
            loadRoomMessages(room_id, true); // Force scroll to bottom immediately
        })
        .catch((err) => console.error("Error sending:", err));
}

function loadRoomMessages(room_id, scrollToBottom = false) {
    getUsersByRoom(room_id).then((messages) => {
        const previousScrollTop = chat_messages.scrollTop;
        const previousScrollHeight = chat_messages.scrollHeight;
        const isAtBottom = (previousScrollHeight - previousScrollTop - chat_messages.clientHeight) < 60;

        chat_messages.innerHTML = "";

        if (messages.length === 0) {
            chat_messages.innerHTML = "<div class='empty-state'>💬 Enter Room ID and User ID above</div>";
            return;
        }
        // order by `timestamp` each time asc
        const _messagesList = messages.sort((a, b) => {
            return new Date(a.timestamp) - new Date(b.timestamp);
        });

        debugger;

        _messagesList.forEach((msg) => {
            const isMe = msg.deviceId === myDeviceId;

            const bubble = document.createElement("div");
            bubble.className = isMe ? "bubble-right" : "bubble-left";

            const timeString = new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

            bubble.innerHTML = `
        <div class="bubble-user">${msg.userId}</div>
        <div class="bubble-text">${msg.message}</div>
        <div class="bubble-time">${timeString}</div>
    `;

            chat_messages.appendChild(bubble);
        });

        // WhatsApp behavior: Scroll if user sent message OR was already at bottom
        if (scrollToBottom || isAtBottom) {
            chat_messages.scrollTop = chat_messages.scrollHeight;
        }
    });
}

// ── BACKGROUND SYNC ──────────────────────────────────────────
setInterval(() => {
    const room_id = roomIdInput.value.trim();
    if (room_id) loadRoomMessages(room_id, false);
}, 3000);