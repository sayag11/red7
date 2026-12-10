import {describe, it, expect, vi} from 'vitest';
import {initListener} from './onlineUtils';
import {socketEvents} from './socketEvents';

describe('onlineUtils', () => {
	describe('initListener', () => {
		it('should register a socket event and call the callback', () => {
			const socket = {
				id: 'test-socket-1',
				on: vi.fn((event, cb) => {
					if (event === 'testEvent') {
						cb('arg1', 'arg2');
					}
				})
			};
			const io = {};
			const {listenToEvent} = initListener(io, socket);
			
			const callback = vi.fn();
			listenToEvent('testEvent', callback);
			
			expect(socket.on).toHaveBeenCalledWith('testEvent', expect.any(Function));
			expect(callback).toHaveBeenCalledWith('arg1', 'arg2');
		});

		it('should emit error events when callback throws', () => {
			const mockEmit = vi.fn();
			const io = {
				sockets: {
					in: vi.fn().mockReturnValue({emit: mockEmit})
				}
			};
			
			const socket = {
				id: 'test-socket-1',
				on: vi.fn((event, cb) => {
					if (event === 'testEvent') {
						cb();
					}
				})
			};
			
			// Mock console.log to avoid noise in test output
			const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
			
			const {listenToEvent} = initListener(io, socket);
			const callback = vi.fn(() => {
				throw new Error('Test Error');
			});
			
			listenToEvent('testEvent', callback);
			
			expect(io.sockets.in).toHaveBeenCalledWith('test-socket-1');
			expect(io.sockets.in).toHaveBeenCalledTimes(2); // One for ONLINE_STATUS_UPDATE, one for GAME_STATUS_UPDATE
			
			expect(mockEmit).toHaveBeenCalledWith(socketEvents.ONLINE_STATUS_UPDATE, {
				connectedToServer: false
			});
			expect(mockEmit).toHaveBeenCalledWith(socketEvents.GAME_STATUS_UPDATE, {
				error: expect.stringContaining('Error! Error: Test Error')
			});
			
			consoleSpy.mockRestore();
		});
	});
});
