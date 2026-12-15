// Replayable, fixed-step p2 trajectories. Neither p2 nor a physics timer ships to the browser.
import { World, Body, Box, Plane } from 'p2-es'

function sample(body, gravity, floor, frames) {
  const world = new World({ gravity: [0, gravity] })
  if (floor) {
    const ground = new Body()
    ground.addShape(new Plane())
    world.addBody(ground)
    world.defaultContactMaterial.restitution = 0.19
  }
  body.addShape(new Box({ width: 1, height: 2 }))
  world.addBody(body)
  const result = []
  for (let i = 0; i <= frames; i++) {
    const [x, y] = body.position
    result.push([x, y - 1, body.angle].map(v => Math.round(v * 1000) / 1000))
    world.step(1 / 60)
  }
  return result
}

export const landing = sample(new Body({
  mass: 1, position: [0, 11], fixedRotation: true, damping: 0
}), -12, true, 116)
export const separation = sample(new Body({
  mass: 1, position: [0, 1], velocity: [1.8, -0.9], angularVelocity: -0.26, damping: 0
}), -4, false, 146)
