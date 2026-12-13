const { io } = require("socket.io-client");

const socket = io("http://localhost:5000");

socket.on("connect", () => {
    console.log("Connected:", socket.id);

    socket.emit("joinRoom", "general");

    setTimeout(() => {
        socket.emit("chatMessage", {
            room: "general",
            username: "Manas",
            message: "Hello everyone!"
        });
    }, 1000);
});

socket.on("message", (msg) => {
    console.log(msg);
});

socket.on("chatMessage", (data) => {
    console.log("New message:", data);
});