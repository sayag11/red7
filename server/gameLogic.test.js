import {describe, it, expect, vi, beforeEach} from 'vitest';
import {initializeGame, sweepStaleRooms} from './gameLogic';
import {socketEvents} from './socketEvents';
import * as initUtils from './utils/initUtils';

// Mock dependencies
vi.mock('./utils/initUtils', async (importOriginal) => {
	const actual = await importOriginal();
	return {
		...actual,
		initGameCards: vi.fn(() => ({handsToDeal: [], initialPanelMap: {}, deck: []})),
		pickStartingPlayer: vi.fn(() => 'test-player-id')
	};
});

describe('gameLogic', () => {
	let mockIo;
	let mockSocket;
	let registeredCallbacks;

	beforeEach(() => {
		// Reset state
		registeredCallbacks = {};
		vi.clearAllMocks();

		// Mock socket.io objects
		mockSocket = {
			id: 'socket-123',
			on: vi.fn((event, callback) => {
				registeredCallbacks[event] = callback;
			}),
			emit: vi.fn(),
			join: vi.fn(),
		};

		mockIo = {
			sockets: {
				in: vi.fn(() => ({emit: vi.fn()})),
				emit: vi.fn()
			}
		};
	});

	it('should initialize game and register events', () => {
		initializeGame(mockIo, mockSocket);

		// Should register all socket events
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.DISCONNECT, expect.any(Function));
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.CREATE_ROOM, expect.any(Function));
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.JOIN_ROOM, expect.any(Function));
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.LEAVE_ROOM, expect.any(Function));
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.END_TURN, expect.any(Function));
		expect(mockSocket.on).toHaveBeenCalledWith(socketEvents.PLAYER_LOST, expect.any(Function));

		// Should emit ONLINE_STATUS_UPDATE on initialization
		expect(mockIo.sockets.emit).toHaveBeenCalledWith(socketEvents.ONLINE_STATUS_UPDATE, {
			rooms: expect.any(Object),
			connectedToServer: true
		});
	});

	it('should allow a player to create a room', () => {
		initializeGame(mockIo, mockSocket);
		
		const createRoomCallback = registeredCallbacks[socketEvents.CREATE_ROOM];
		
		// Simulate user creating a room
		createRoomCallback.call(mockSocket, {userName: 'Player1'});

		// It should update rooms list
		const emitCalls = mockIo.sockets.emit.mock.calls;
		const lastCallArgs = emitCalls[emitCalls.length - 1];
		expect(lastCallArgs[0]).toBe(socketEvents.ONLINE_STATUS_UPDATE);
		
		const rooms = lastCallArgs[1].rooms;
		const roomKeys = Object.keys(rooms);
		expect(roomKeys.length).toBe(1);
		
		const createdRoom = rooms[roomKeys[0]];
		expect(createdRoom).toMatchObject({
			creatorName: 'Player1',
			creatorId: 'socket-123',
			players: {}
		});
	});

	it('should let a creator create a new room after leaving the previous one', () => {
		initializeGame(mockIo, mockSocket);

		const createRoomCallback = registeredCallbacks[socketEvents.CREATE_ROOM];
		const leaveRoomCallback = registeredCallbacks[socketEvents.LEAVE_ROOM];

		createRoomCallback.call(mockSocket, {userName: 'Player1'}, {enter: true});

		const emitCalls = mockIo.sockets.emit.mock.calls;
		const rooms = emitCalls[emitCalls.length - 1][1].rooms;
		const enteredRoom = Object.values(rooms).find(
			room => room.creatorId === mockSocket.id && room.players[mockSocket.id]
		);
		expect(enteredRoom).toBeTruthy();

		// leaving empties the room, so it gets deleted
		leaveRoomCallback.call(mockSocket, enteredRoom.roomId);
		expect(rooms[enteredRoom.roomId]).toBeUndefined();

		// creating again should now succeed instead of erroring
		mockSocket.emit.mockClear();
		createRoomCallback.call(mockSocket, {userName: 'Player1'});
		expect(mockSocket.emit).not.toHaveBeenCalledWith(
			socketEvents.GAME_STATUS_UPDATE,
			expect.objectContaining({error: expect.stringContaining('already created')})
		);
	});

	it('should cap the creator name length', () => {
		initializeGame(mockIo, mockSocket);

		registeredCallbacks[socketEvents.CREATE_ROOM].call(mockSocket, {userName: 'x'.repeat(100)});

		const emitCalls = mockIo.sockets.emit.mock.calls;
		const rooms = emitCalls[emitCalls.length - 1][1].rooms;
		const cappedRoom = Object.values(rooms).find(room => room.creatorName === 'x'.repeat(20));
		expect(cappedRoom).toBeTruthy();
		// no room should ever hold an uncapped name
		Object.values(rooms).forEach(room => expect(room.creatorName.length).toBeLessThanOrEqual(20));
	});

	it('should sweep rooms that have been inactive past the TTL', () => {
		initializeGame(mockIo, mockSocket);
		registeredCallbacks[socketEvents.CREATE_ROOM].call(mockSocket, {userName: 'Player1'});

		vi.useFakeTimers();
		vi.setSystemTime(Date.now() + 2 * 60 * 60 * 1000);
		mockIo.sockets.emit.mockClear();
		sweepStaleRooms();
		vi.useRealTimers();

		const [event, payload] = mockIo.sockets.emit.mock.calls[0];
		expect(event).toBe(socketEvents.ONLINE_STATUS_UPDATE);
		expect(Object.keys(payload.rooms).length).toBe(0);
	});
});
