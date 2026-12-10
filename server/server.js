const http = require('http');
const path = require('path');
const express = require('express');
const socketIo = require('socket.io');
const {initializeGame, startRoomSweeper} = require('./gameLogic');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
	maxHttpBufferSize: 1e5, // 100 KB is far more than any legitimate game event needs
	cors: {
		origin: [
			"https://red7.onrender.com",
			// local dev: Vite client and dev-hub proxy origins
			"http://localhost:5175",
			"http://127.0.0.1:5175",
			"http://red7.local"
		]
	}
});

io.on('connection', client => {
	initializeGame(io, client);
});

startRoomSweeper(io);

// Lightweight target for uptime monitors / keep-alive pings
app.get('/healthz', (req, res) => {
	res.status(200).send('ok');
});

// Serve static files from the React frontend app
app.use(express.static(path.join(__dirname, '../dist')));

// Anything that doesn't match the above, send back index.html
app.get('*', (req, res) => {
	res.sendFile(path.join(__dirname, '../dist/index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});