import io from "socket.io-client";
const URL = import.meta.env.PROD ? undefined : "http://127.0.0.1:3000";
// reconnection is on by default with infinite attempts, so clients recover
// on their own after a server restart
const socket = io(URL, {
	autoConnect: false,
	timeout: 10000, //before connect_error and connect_timeout are emitted.
	transports: ["websocket"],
	secure: true
});

export {socket};
