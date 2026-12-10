import {ThemeProvider} from 'styled-components';
import React from 'react';
import {render, screen, fireEvent} from '@testing-library/react';
import {describe, it, expect, vi} from 'vitest';
import {useOnlineStatus} from '../mainGame/hooks/useOnlineStatus';
import {UserSection} from './UserSection';

// Mock the hook
vi.mock('../mainGame/hooks/useOnlineStatus', () => ({
	useOnlineStatus: vi.fn(),
}));

// Mock theme
const theme = {
	fontWeights: {semibold: 600},
	colors: {textMuted: '#666', surface: '#fff', border: '#ccc', text: '#000', primary: '#f00'},
	radii: {md: '4px'},
	transition: '0.2s',
	shadows: {focus: 'none'}
};

describe('UserSection Component', () => {
	it('renders input with userName and updates on change', () => {
		const updateOnlineStatusMock = vi.fn();
		useOnlineStatus.mockReturnValue({
			onlineStatus: {socketId: '12345678', userName: 'TestUser'},
			updateOnlineStatus: updateOnlineStatusMock,
		});

		render(
			<ThemeProvider theme={theme}>
				<UserSection />
			</ThemeProvider>
		);

		// Initial render
		const input = screen.getByPlaceholderText('Enter your name');
		expect(input.value).toBe('TestUser');

		// the useEffect sets the default username if socket is present, let's check it was called.
		expect(updateOnlineStatusMock).toHaveBeenCalledWith({userName: 'Player #1'}); // shortenId('12345678', 1) => '1'

		// Simulate change
		fireEvent.change(input, {target: {value: 'NewName'}});
		expect(updateOnlineStatusMock).toHaveBeenCalledWith({userName: 'NewName'});
	});
});
