import { isDark } from "./scheme";
import { darkTheme, lightTheme, palette, type AppTheme } from "./colors";

export { darkTheme, lightTheme, palette };
export type { AppTheme };
export { layout, radii, spacing } from "./spacing";
export { fonts, typography, type TypographyVariant } from "./typography";

export { isDark, themed } from "./scheme";

/** The theme for the appearance the app launched in (fixed per launch, see scheme.ts). */
export function useAppTheme(): AppTheme {
  return isDark ? darkTheme : lightTheme;
}
