import styled, {css} from "styled-components";
import {flex} from "./Flex";

export const flexCenterHorizontal = css`
  ${flex};
  align-items: center;
`;

export const FlexCenterHorizontal = styled.div`
  ${flexCenterHorizontal};
`;
