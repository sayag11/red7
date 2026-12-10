import React from "react";
import {Button} from "../ui";

const ActionButton = ({action}) => {
	const {callback, text, blocked} = action || {};

	return (
		<Button
			$variant="success"
			$size="sm"
			$fullWidth
			disabled={blocked}
			onClick={!blocked ? callback : undefined}
		>
			{text}
		</Button>
	);
};

export default ActionButton;
