import {blocks} from './blocks.js'
import {uptown} from './uptown.js'
import {foundry} from './foundry.js'
import {links} from './links.js'
import {tank} from './tank.js'
import {hoists} from './hoists.js'

// The district builders that can run in a worker. Each must make the same
// geometry, collision and calls there as on the main thread (see workshop.js).
export const builders={blocks,uptown,foundry,links,tank,hoists}
