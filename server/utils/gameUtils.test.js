import {describe, it, expect} from 'vitest';
import {getPlayersStr, getNextPlayerId} from './gameUtils.js';

describe('gameUtils', () => {
	describe('getPlayersStr', () => {
		it('should format players string correctly', () => {
			const players = {
				'123': {id: '123'},
				'456': {id: '456'}
			};
			const result = getPlayersStr(players);
			expect(result).toBe('2 players: [123, ,456, ]');
		});
	});

	describe('getNextPlayerId', () => {
		it('should return next player id correctly', () => {
			const p1 = {id: 'p1', index: 0};
			const p2 = {id: 'p2', index: 1};
      
			const roomPlayers = {
				'p1': p1,
				'p2': p2
			};

			const playerObj = {
				id: 'p1',
				index: 0,
				opponents: ['p2'] // length 1
			};

			const nextId = getNextPlayerId(roomPlayers, playerObj);
			expect(nextId).toBe('p2');
		});
	});
});
