import {block} from './kilns/fabric.js'
import {marks} from './kilns/marks.js'
import {powerhouse} from './kilns/power.js'
import {hotel} from './kilns/hotel.js'
import {court} from './kilns/court.js'

export function kilns(ctx,atlas,matte,washed,watch) {
  const signs=marks(ctx.low)
  const station=block(ctx,atlas,signs,334578,matte,washed)
  powerhouse(station)
  station.build('Vane generating station',watch)

  const inland=block(ctx,atlas,signs,4139982,matte,washed)
  hotel(inland)
  court(inland)
  inland.build('Adelia and the print shops',watch)
}
