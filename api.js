// IMPORT FIRESTORE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyA6pQpih3BYKfNOlQTSq6_l9anH5A9WEpM",
    authDomain: "myproject-fc7d6.firebaseapp.com",
    projectId: "myproject-fc7d6",
    storageBucket: "myproject-fc7d6.firebasestorage.app",
    messagingSenderId: "648665634159",
    appId: "1:648665634159:web:29cd80c1191cd70f99049a"
};

// INITIALIZE
const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// GENERATE OR REUSE DEVICE ID
export function getDeviceId() {
    let deviceId = localStorage.getItem("deviceId");
    if (!deviceId) {
        deviceId = "xx:xx:xx:xx:xx:xx".replace(/x/g, () => {
            return Math.floor(Math.random() * 16).toString(16).toUpperCase();
        });
        localStorage.setItem("deviceId", deviceId);
    }
    return deviceId;
}

// SAVE message to Firestore
export function saveData(room_id, user_id, message) {
    const users_ref = collection(db, "users");
    const deviceId  = getDeviceId();
    const timestamp = new Date().toLocaleString();

    return addDoc(users_ref, {
        roomId:    room_id,
        userId:    user_id,
        message:   message,
        deviceId:  deviceId,
        timestamp: timestamp
    });
}

// QUERY: get all messages where roomId matches
export function getUsersByRoom(room_id) {
    const users_ref  = collection(db, "users");
    const room_query = query(users_ref, where("roomId", "==", room_id));

    return getDocs(room_query).then((snapshot) => {
        const users = [];
        snapshot.forEach((doc) => {
            users.push(doc.data());
        });
        return users;
    });
}
