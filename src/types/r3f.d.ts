import type { ThreeElements } from "@react-three/fiber";

// @react-three/fiber v8 registers its JSX tags on the global JSX namespace, which
// @types/react 19 no longer provides. This re-registers them on React's own JSX namespace.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
