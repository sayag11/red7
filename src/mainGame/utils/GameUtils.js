// The canvas-rule engine now lives in src/game/rules.ts (framework-free,
// TypeScript, fully unit tested). Re-exported here so existing imports
// (useHandActions.js) don't need to change.
export {checkMove, checkTurn} from "../../game/rules";
