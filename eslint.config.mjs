import { defineConfig, globalIgnores } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import typescript from "typescript-eslint";

export default defineConfig([...typescript.configs.recommended, hooks.configs.flat["recommended-latest"], globalIgnores(["package/dist/**"])]);
