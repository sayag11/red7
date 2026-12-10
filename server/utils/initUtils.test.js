import {describe, it, expect} from 'vitest';
import {initGameCards, pickStartingPlayer} from './initUtils';

describe('initUtils', () => {
	describe('initGameCards', () => {
		it('should initialize game cards for players', () => {
			const roomPlayers = {
				'socket-1': {id: 'socket-1', userName: 'Player 1'},
				'socket-2': {id: 'socket-2', userName: 'Player 2'},
			};
			
			const {handsToDeal, initialPanelMap, deck} = initGameCards(roomPlayers);
			
			expect(handsToDeal).toHaveLength(2);
			expect(handsToDeal[0].hand).toHaveLength(7);
			expect(handsToDeal[1].hand).toHaveLength(7);
			expect(handsToDeal[0].playerId).toBe('socket-1');
			expect(handsToDeal[1].playerId).toBe('socket-2');
			
			expect(Object.keys(initialPanelMap)).toHaveLength(2);
			expect(initialPanelMap['socket-1'].card).toBeDefined();
			expect(initialPanelMap['socket-2'].card).toBeDefined();
			
			// 49 total cards, 14 dealt to hands, 2 dealt to panel = 33 cards left in deck
			expect(deck).toHaveLength(33);
		});
	});

	describe('pickStartingPlayer', () => {
		it('should pick player with higher number card', () => {
			const initialPanelMap = {
				'player-1': {id: 'player-1', card: {number: 3, color: 'red'}},
				'player-2': {id: 'player-2', card: {number: 5, color: 'blue'}}
			};
			expect(pickStartingPlayer(initialPanelMap)).toBe('player-2');
		});

		it('should pick player with higher color score if numbers are equal', () => {
			const initialPanelMap = {
				'player-1': {id: 'player-1', card: {number: 4, color: 'red'}},   // score 7
				'player-2': {id: 'player-2', card: {number: 4, color: 'blue'}}   // score 3
			};
			expect(pickStartingPlayer(initialPanelMap)).toBe('player-1');
		});
	});
});
