import styled from "styled-components";
import React from "react";
import MainMenuScreen from "../mainMenu/MainMenuScreen";
import ErrorPanel from "../shared/components/ErrorPanel/ErrorPanel";
import {flexSpace, FlexColumn} from "../shared/components/Flex";
import GameScreen from "./components/GameScreen/GameScreen";
import {useDevStartGame} from "./hooks/devHooks";
import {useInitActions} from "./hooks/useInitActions";

const Wrapper = styled(FlexColumn)`
	height: 100%;
	width: 100%;
	overflow: hidden;
	color: ${({theme}) => theme.colors.text};
`;

const App = () => {
	const isGameOn = useInitActions();

	// useDevStartGame();

	return (
		<Wrapper>
			<ErrorPanel />
			{isGameOn ? <GameScreen /> : <MainMenuScreen />}
		</Wrapper>
	);
};

export default App;
