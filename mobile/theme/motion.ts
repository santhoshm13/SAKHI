/**
 * Motion presets, tuned to feel like iOS: springs that settle without wobble,
 * short travel (8pt, not 25), and scale-ins that start near full size instead
 * of from zero. Built on Reanimated presets so Reduce Motion is honoured.
 */
import { Platform } from "react-native";
import { FadeInDown, ZoomIn } from "react-native-reanimated";

// On web, Reanimated's spring entering animations leave cards pinned with
// position:absolute, stacking them over each other and blocking taps. Web gets
// no entering animation; native keeps it.
const NATIVE = Platform.OS !== "web";

/** Shared spring for presses, toggles and sheets. */
export const SPRING = { damping: 20, stiffness: 260, mass: 0.9 } as const;

/** Content arriving: a short rise and fade, settling on a spring. */
export const riseIn = (delay = 0) =>
  !NATIVE ? undefined : FadeInDown.springify()
    .damping(SPRING.damping)
    .stiffness(SPRING.stiffness)
    .mass(SPRING.mass)
    .delay(delay)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] });

/** A small confirmation (done, saved): grows the last few percent instead of from nothing. */
export const popIn = () =>
  !NATIVE ? undefined : ZoomIn.springify().damping(16).stiffness(280).withInitialValues({ transform: [{ scale: 0.92 }] });
