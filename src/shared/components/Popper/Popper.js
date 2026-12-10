import React from "react";
import TippyOrigin from "@tippyjs/react";
import "./popper.css";

const Popper = ({children, ...props}) => {
	return (
		<TippyOrigin {...props}>
			<span>{children}</span>
		</TippyOrigin>
	);
};

export default Popper;
