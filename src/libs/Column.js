import React from 'react';
import {Column as ColumnOrigin} from "react-virtualized";

export const Column = ({
	...props
}) => {

	return (
		<ColumnOrigin
			{...props}
		/>
	);
};