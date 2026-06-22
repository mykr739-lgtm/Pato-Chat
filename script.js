// ================ Firebase Config ================
const firebaseConfig = {
  apiKey: "AIzaSyBv_t0WmIQq9YppT_8IjqlEHotO4ef9mmI",
  authDomain: "my-family-chat-d602d.firebaseapp.com",
  projectId: "my-family-chat-d602d",
  storageBucket: "my-family-chat-d602d.firebasestorage.app",
  messagingSenderId: "849170686879",
  appId: "1:849170686879:web:d8ac51b98c4ba2d23a93aa"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ================ متغیرها ================
let username = "";
let isAdmin = false;

// 🔐 ورود
function login() {
    const passInput = document.getElementById("pass");
    const msg = document.getElementById("msg");
    const pass = passInput.value.trim();

    if (pass === "8585") {                    // رمز کاربر معمولی
        username = prompt("اسم شما چیه؟ 👤") || "ناشناس";
        isAdmin = false;
        openChat();
    }
    else if (pass === "شاه یزدان") {         // رمز ادمین
        username = prompt("اسم ادمین چیه؟ 🛡") || "ادمین";
        username = "🛡 " + username;
        isAdmin = true;
        openChat();
    }
    else {
        msg.innerHTML = "❌ رمز اشتباه است!";
        msg.style.color = "red";
    }
}

// باز کردن صفحه چت
function openChat() {
    document.getElementById("login").style.display = "none";
    document.getElementById("chatPage").style.display = "flex";
    loadMessages();
}

// 📩 ارسال پیام
function send() {
    const textInput = document.getElementById("text");
    const text = textInput.value.trim();

    if (!text) return;

    db.collection("messages").add({
        name: username,
        text: text,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        textInput.value = "";
    }).catch(err => {
        console.error("خطا در ارسال:", err);
    });
}

// 📥 لود پیام‌ها به صورت realtime
function loadMessages() {
    const messagesDiv = document.getElementById("messages");

    db.collection("messages")
        .orderBy("timestamp", "asc")
        .onSnapshot((snapshot) => {
            messagesDiv.innerHTML = "";

            snapshot.forEach((doc) => {
                const msg = doc.data();
                const div = document.createElement("div");
                div.className = "msg";

                div.innerHTML = `
                    <strong>${msg.name || "ناشناس"}:</strong> 
                    ${msg.text}
                `;

                // دکمه حذف برای ادمین
                if (isAdmin) {
                    const deleteBtn = document.createElement("button");
                    deleteBtn.textContent = "حذف";
                    deleteBtn.style.marginRight = "10px";
                    deleteBtn.style.background = "#ff4444";
                    deleteBtn.style.color = "white";
                    deleteBtn.style.border = "none";
                    deleteBtn.style.borderRadius = "4px";
                    deleteBtn.onclick = () => {
                        db.collection("messages").doc(doc.id).delete();
                    };
                    div.appendChild(deleteBtn);
                }

                messagesDiv.appendChild(div);
            });

            // اسکرول خودکار به پایین
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        });
}

// ارسال با کلید Enter
document.addEventListener("DOMContentLoaded", () => {
    const textInput = document.getElementById("text");
    textInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") send();
    });
});