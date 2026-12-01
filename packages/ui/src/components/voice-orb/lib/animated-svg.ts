import Animated from 'react-native-reanimated'
import { Circle, G, Path } from 'react-native-svg'

const makePath = () => Animated.createAnimatedComponent(Path)
const makeCircle = () => Animated.createAnimatedComponent(Circle)
const makeGroup = () => Animated.createAnimatedComponent(G)

let animatedPath: ReturnType<typeof makePath> | undefined
let animatedCircle: ReturnType<typeof makeCircle> | undefined
let animatedGroup: ReturnType<typeof makeGroup> | undefined

export const getAnimatedPath = () => (animatedPath ??= makePath())
export const getAnimatedCircle = () => (animatedCircle ??= makeCircle())
export const getAnimatedGroup = () => (animatedGroup ??= makeGroup())
