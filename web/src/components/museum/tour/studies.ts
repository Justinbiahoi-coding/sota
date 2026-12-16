import * as THREE from "three"
import type { Study } from "./model-stage"
import type { StudyId } from "./types"

// Architectural and material studies built in code for rooms that have no open 3D scans.
// Lengths are metres for the building, and free units for the mobile and the material study.

const CONCRETE = "#cdb9aa"
const INK = "#26211f"
const GLASS = "#1d2a30"

function noiseTexture(colors: [string, string], repeat: number, grain = 1) {
  const size = 256
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const paint = canvas.getContext("2d")
  if (paint) {
    paint.fillStyle = colors[0]
    paint.fillRect(0, 0, size, size)
    paint.fillStyle = colors[1]
    // A small fixed sequence keeps the surface identical on every visit.
    let seed = 7
    const next = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let dot = 0; dot < 2600; dot++) {
      paint.globalAlpha = next() * .34
      const width = (.6 + next() * 2.6) * grain
      paint.beginPath()
      paint.arc(next() * size, next() * size, width, 0, Math.PI * 2)
      paint.fill()
    }
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeat, repeat)
  return texture
}

function concrete() {
  const map = noiseTexture([CONCRETE, "#8f7365"], .12)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({ map, roughness: .92 })
}

function ring(outer: number, inner: number, height: number, shift = 0) {
  const shape = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2, false)
  shape.holes.push(new THREE.Path().absarc(shift, 0, inner, 0, Math.PI * 2, true))
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 96 })
  return geometry.rotateX(-Math.PI / 2)
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, y = 0) {
  const result = new THREE.Mesh(geometry, material)
  result.position.y = y
  result.castShadow = result.receiveShadow = true
  return result
}

function visitor(height = 1.7, color = "#a3262a") {
  const person = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color, roughness: .7 })
  person.add(mesh(new THREE.CapsuleGeometry(height * .13, height * .52, 6, 14), material, height * .4))
  person.add(mesh(new THREE.SphereGeometry(height * .085, 16, 12), material, height * .88))
  return person
}

const OUTER = 35.2
const INNER = 17.5
const LIFT = 4.3
const STOREY = 6.9

/** One storey: a floor, a closed outer wall and a glazed wall towards the courtyard. */
function storey(wall: THREE.Material, glass: THREE.Material, partitions: boolean) {
  const level = new THREE.Group()
  level.add(mesh(ring(OUTER, INNER, .5), wall))
  level.add(mesh(ring(OUTER, OUTER - .9, STOREY - .5), wall, .5))
  level.add(mesh(ring(INNER + .35, INNER + .2, STOREY - .5), glass, .5))
  const bays = 40
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, STOREY - .5, .42), wall, bays)
  fins.castShadow = true
  const place = new THREE.Object3D()
  for (let bay = 0; bay < bays; bay++) {
    const angle = bay / bays * Math.PI * 2
    place.position.set(Math.cos(angle) * (INNER - .1), STOREY / 2 + .25, Math.sin(angle) * (INNER - .1))
    place.rotation.y = -angle
    place.updateMatrix()
    fins.setMatrixAt(bay, place.matrix)
  }
  level.add(fins)
  if (partitions) {
    const middle = (OUTER + INNER) / 2 - 2.2
    level.add(mesh(ring(middle + .25, middle - .05, STOREY - 2.2), wall, .5))
    for (let wallIndex = 0; wallIndex < 12; wallIndex++) {
      const angle = (wallIndex + .5) / 12 * Math.PI * 2
      const length = OUTER - middle - 5.5
      const partition = mesh(new THREE.BoxGeometry(length, STOREY - 2.2, .3), wall, (STOREY - 2.2) / 2 + .5)
      const distance = middle + length / 2 + .1
      partition.position.x = Math.cos(angle) * distance
      partition.position.z = Math.sin(angle) * distance
      partition.rotation.y = -angle
      level.add(partition)
    }
  }
  return level
}

function fountain(basin: number) {
  const group = new THREE.Group()
  const bronze = new THREE.MeshStandardMaterial({ color: "#4b4038", roughness: .45, metalness: .65 })
  group.add(mesh(ring(basin, basin - .9, .7), bronze))
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(basin - .9, 64).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: "#54737c", roughness: .12, metalness: .35 }),
  )
  water.position.y = .45
  water.receiveShadow = true
  group.add(water)

  const count = 620
  const positions = new Float32Array(count * 3)
  const drops = Array.from({ length: count }, (_, index) => ({
    start: index / count * 2.6,
    angle: index * 2.39996,
    spread: .25 + (index * 7 % 31) / 31 * .95,
  }))
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  const spray = new THREE.Points(geometry, new THREE.PointsMaterial({
    color: "#eef6f7", size: .026, transparent: true, opacity: .82, depthWrite: false,
  }))
  spray.frustumCulled = false
  spray.userData.fixed = true
  group.add(spray)
  let clock = 0
  let jet = 12
  function flow(seconds: number) {
    clock += seconds
    const speed = Math.sqrt(2 * 9.81 * Math.max(jet, .05))
    const life = 2 * speed / 9.81
    drops.forEach(({ start, angle, spread }, index) => {
      const time = (clock + start * life / 2.6) % life
      positions[index * 3] = Math.cos(angle) * spread * time * .55
      positions[index * 3 + 1] = .5 + speed * time - 4.905 * time * time
      positions[index * 3 + 2] = Math.sin(angle) * spread * time * .55
    })
    geometry.attributes.position.needsUpdate = true
  }
  flow(0)
  return { group, flow, setJet: (height: number) => { jet = height; flow(0) } }
}

function piers(wall: THREE.Material) {
  const group = new THREE.Group()
  for (let index = 0; index < 4; index++) {
    const angle = (index + .5) * Math.PI / 2
    const shape = new THREE.Shape()
      .moveTo(-8.4, LIFT).lineTo(-5.4, 0).lineTo(5.4, 0).lineTo(8.4, LIFT).closePath()
    const body = new THREE.ExtrudeGeometry(shape, { depth: 5.6, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelSegments: 3 })
    body.translate(0, 0, -2.8)
    const pier = mesh(body, wall)
    const distance = (OUTER + INNER) / 2
    pier.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance)
    pier.rotation.y = -angle
    group.add(pier)
  }
  return group
}

function plaza(width: number, depth: number) {
  const map = noiseTexture(["#b8aca0", "#887a70"], 14)
  map.colorSpace = THREE.SRGBColorSpace
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(width, .6, depth),
    new THREE.MeshStandardMaterial({ map, roughness: .95 }),
  )
  ground.position.y = -.3
  ground.receiveShadow = true
  return ground
}

function sunlight(reach: number) {
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -.0004
  sun.shadow.normalBias = .02
  // The stage scales every model to radius 1, and shadow cameras do not inherit that scale.
  Object.assign(sun.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: .1, far: 6 })
  const latitude = THREE.MathUtils.degToRad(38.89)
  return {
    sun,
    /** The sun over Washington on an equinox. x points east and z points south. */
    setHour(hour: number) {
      const turn = (hour - 12) * Math.PI / 12
      const height = Math.cos(latitude) * Math.cos(turn)
      sun.position.set(-Math.sin(turn), Math.max(height, .04), Math.sin(latitude) * Math.cos(turn)).multiplyScalar(reach * 2.6)
      const low = 1 - Math.min(height / .5, 1)
      sun.color.set("#fff3e0").lerp(new THREE.Color("#ff9a5a"), low * .75)
      sun.intensity = 1.1 + 2.6 * Math.min(height / .4, 1)
    },
  }
}

function drum(): Study {
  const object = new THREE.Group()
  const wall = concrete()
  const glass = new THREE.MeshStandardMaterial({ color: GLASS, roughness: .16, metalness: .5 })
  object.add(plaza(112, 92), piers(wall))
  const levels = [0, 1, 2].map((index) => {
    const level = storey(wall, glass, index < 2)
    level.position.y = LIFT + index * STOREY
    object.add(level)
    return level
  })
  const roof = mesh(ring(OUTER, INNER, .6), wall, LIFT + STOREY * 3)
  object.add(roof)
  // The only opening in the outer wall looks north over the Mall.
  const balcony = mesh(
    new THREE.CylinderGeometry(OUTER + .06, OUTER + .06, 3.1, 48, 1, true, Math.PI - .31, .62),
    new THREE.MeshStandardMaterial({ color: "#1a1715", roughness: .3, metalness: .3, side: THREE.DoubleSide }), 3.4)
  levels[1].add(balcony)
  const water = fountain(9.1)
  object.add(water.group)
  const guest = visitor()
  guest.position.set(16, 0, 40)
  object.add(guest)
  const day = sunlight(60)
  object.add(day.sun, day.sun.target)
  return {
    object,
    sunlit: true,
    set(id, value) {
      if (id === "hour") day.setHour(Number(value))
      if (id === "lift") {
        const gap = Number(value) / 100 * 11
        levels.forEach((level, index) => { level.position.y = LIFT + index * STOREY + gap * index })
        roof.position.y = LIFT + STOREY * 3 + gap * 3
      }
    },
    tick(seconds) {
      water.flow(seconds)
      return true
    },
  }
}

function courtyard(): Study {
  const object = new THREE.Group()
  const wall = concrete()
  const glass = new THREE.MeshStandardMaterial({ color: GLASS, roughness: .14, metalness: .55 })
  const ground = mesh(ring(OUTER, .01, .5), wall, -.5)
  object.add(ground)
  // Half of the drum is left out so that the visitor can look in.
  const half = new THREE.Group()
  const face = new THREE.CylinderGeometry(INNER + .3, INNER + .3, STOREY * 3, 80, 1, true, Math.PI / 2, Math.PI)
  const pane = glass.clone()
  pane.side = THREE.DoubleSide
  half.add(mesh(face, pane, LIFT + STOREY * 1.5))
  const bays = 20
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, STOREY * 3, .5), wall, bays + 1)
  const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, .9, Math.PI * INNER / bays + .1), wall, bays * 4)
  const place = new THREE.Object3D()
  for (let bay = 0; bay < bays; bay++) for (let row = 0; row < 4; row++) {
    const turn = Math.PI / 2 + (bay + .5) / bays * Math.PI
    place.position.set(Math.sin(turn) * INNER, LIFT + row * STOREY, Math.cos(turn) * INNER)
    place.rotation.y = turn + Math.PI / 2
    place.updateMatrix()
    beams.setMatrixAt(bay * 4 + row, place.matrix)
  }
  fins.castShadow = beams.castShadow = fins.receiveShadow = beams.receiveShadow = true
  // Fins follow the same half circle as the beams.
  for (let bay = 0; bay <= bays; bay++) {
    const turn = Math.PI / 2 + bay / bays * Math.PI
    place.position.set(Math.sin(turn) * INNER, LIFT + STOREY * 1.5, Math.cos(turn) * INNER)
    place.rotation.y = turn + Math.PI / 2
    place.updateMatrix()
    fins.setMatrixAt(bay, place.matrix)
  }
  half.add(fins, beams)
  object.add(half)
  const water = fountain(9.1)
  object.add(water.group)
  for (const [x, z] of [[11.5, 5.5], [12.2, 4.6], [-10, 9.5]]) {
    const guest = visitor(1.7, x > 12 ? INK : "#a3262a")
    guest.position.set(x, 0, z)
    object.add(guest)
  }
  const day = sunlight(40)
  day.setHour(11)
  object.add(day.sun, day.sun.target)
  return {
    object,
    sunlit: true,
    set(id, value) {
      if (id === "jet") water.setJet(Number(value))
      if (id === "hour") day.setHour(Number(value))
    },
    tick(seconds) {
      water.flow(seconds)
      return true
    },
  }
}

function ringFloor(): Study {
  const object = new THREE.Group()
  const wall = concrete()
  const glass = new THREE.MeshStandardMaterial({ color: "#88a3a8", roughness: .1, metalness: .3, transparent: true, opacity: .45 })
  object.add(storey(wall, glass, true))
  const paints = ["#a3262a", "#27496d", "#d9a441", "#e9e1d3", "#33302e", "#5c7a5e"]
  const middle = (OUTER + INNER) / 2 - 2.2
  for (let index = 0; index < 24; index++) {
    const angle = (index + .28 + (index % 2) * .44) / 24 * Math.PI * 2
    const picture = mesh(new THREE.BoxGeometry(.18, 2.4, 2.2 + index % 3 * .7),
      new THREE.MeshStandardMaterial({ color: paints[index % paints.length], roughness: .75 }), 2.7)
    picture.position.x = Math.cos(angle) * (OUTER - 1.05)
    picture.position.z = Math.sin(angle) * (OUTER - 1.05)
    picture.rotation.y = -angle
    object.add(picture)
  }
  const bronze = new THREE.MeshStandardMaterial({ color: "#5b4433", roughness: .38, metalness: .8 })
  const forms = [new THREE.TorusGeometry(.75, .26, 16, 40), new THREE.ConeGeometry(.6, 2, 24), new THREE.IcosahedronGeometry(.9, 0), new THREE.CapsuleGeometry(.38, 1.3, 8, 20)]
  for (let index = 0; index < 12; index++) {
    const angle = index / 12 * Math.PI * 2
    const base = mesh(new THREE.BoxGeometry(1.3, 1, 1.3), wall, 1)
    const form = mesh(forms[index % forms.length], bronze, 2.5)
    const distance = INNER + 2.1
    for (const item of [base, form]) {
      item.position.x = Math.cos(angle) * distance
      item.position.z = Math.sin(angle) * distance
      item.rotation.y = -angle
    }
    object.add(base, form)
  }
  const walker = visitor(3.4)
  walker.position.y = .5
  object.add(walker)
  // A pale line marks the whole lap and a red one the part already walked.
  const steps = 240
  const laps = { inner: INNER + 4.4, outer: middle + 6.6 }
  const trails = Object.entries(laps).map(([id, radius]) => {
    const line = (width: number, color: string, y: number) => {
      const strip = new THREE.Mesh(
        new THREE.RingGeometry(radius - width, radius + width, steps, 1, Math.PI / 4).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color }),
      )
      strip.position.y = y
      strip.userData.fixed = true
      object.add(strip)
      return strip
    }
    return { id, whole: line(.09, "#a3262a", .56), walked: line(.34, "#b3202a", .6) }
  })
  let path: keyof typeof laps = "inner"
  let walked = 0
  const step = () => {
    const distance = laps[path]
    for (const { id, whole, walked: part } of trails) {
      whole.visible = part.visible = id === path
      part.geometry.setDrawRange(0, Math.round(walked / 100 * steps) * 6)
    }
    const angle = walked / 100 * Math.PI * 2 + Math.PI / 4
    walker.position.x = Math.cos(angle) * distance
    walker.position.z = -Math.sin(angle) * distance
  }
  step()
  return {
    object,
    set(id, value) {
      if (id === "path" && String(value) in laps) path = value as keyof typeof laps
      if (id === "walk") walked = Number(value)
      step()
    },
  }
}

type Arm = { group: THREE.Group; speed: number; tilt: number; tiltSpeed: number; phase: number; reach: number }

function mobile(): Study {
  const object = new THREE.Group()
  const steel = new THREE.MeshStandardMaterial({ color: INK, roughness: .5, metalness: .5 })
  const palette = ["#b3202a", "#27496d", "#e8dcc6", "#26211f", "#d39a2d", "#b3202a"]
  const arms: Arm[] = []
  const petals = new Map<THREE.Object3D, Arm>()

  function leaf(size: number, color: string) {
    const shape = new THREE.Shape()
      .moveTo(0, size * .95)
      .bezierCurveTo(size * .75, size * .8, size * .85, -size * .35, size * .12, -size * .9)
      .bezierCurveTo(-size * .5, -size * .75, -size * .78, size * .3, 0, size * .95)
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .02, bevelEnabled: true, bevelSize: .012, bevelThickness: .008, bevelSegments: 2, curveSegments: 28 })
    const plate = mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .08, side: THREE.DoubleSide }))
    plate.rotation.x = -.42
    return plate
  }

  const sizes = [.62, .52, .47, .4, .34, .3]
  // Each arm carries one leaf on one side and the rest of the mobile on the other.
  // The wire hangs where both sides weigh the same: distance times weight is equal.
  const weights = sizes.map((size) => size * size)
  let parent: THREE.Object3D = object
  let drop = 0
  for (let level = 0; level < sizes.length - 1; level++) {
    const near = weights[level]
    const rest = weights.slice(level + 1).reduce((sum, weight) => sum + weight, 0)
    const length = 2.5 - level * .33
    const toLeaf = length * rest / (near + rest)
    const toRest = length - toLeaf
    const side = level % 2 ? -1 : 1
    const group = new THREE.Group()
    group.position.y = drop
    const wire = mesh(new THREE.CylinderGeometry(.006, .006, .5, 6), steel, .25)
    const rod = mesh(new THREE.CylinderGeometry(.014, .014, length, 8), steel)
    rod.rotation.z = Math.PI / 2
    rod.position.x = side * (toRest - toLeaf) / 2
    group.add(wire, rod)
    const plate = leaf(sizes[level], palette[level])
    plate.position.set(-side * toLeaf, -sizes[level] * .55, 0)
    group.add(plate)
    const arm: Arm = { group, speed: 0, tilt: 0, tiltSpeed: 0, phase: level * 1.7, reach: length }
    arms.push(arm)
    petals.set(plate, arm)
    const hook = new THREE.Group()
    hook.position.x = side * toRest
    group.add(hook)
    parent.add(group)
    group.rotation.y = level * .75
    parent = hook
    drop = -.5
    if (level === sizes.length - 2) {
      const last = leaf(sizes[level + 1], palette[level + 1])
      last.position.y = -sizes[level + 1] * .55
      hook.add(last)
      petals.set(last, arm)
    }
  }
  const hanger = mesh(new THREE.CylinderGeometry(.09, .09, .05, 24), steel, .52)
  object.add(hanger)

  let wind = 0
  let extra = 0
  let clock = 0
  return {
    object,
    set(id, value) {
      if (id === "wind") wind = Number(value) / 100
      if (id === "weight") extra = Number(value) / 100
    },
    poke(target) {
      const arm = petals.get(target) ?? arms[0]
      arm.speed += 1.5 / arm.reach
      arm.tiltSpeed += .5
    },
    tick(seconds) {
      clock += seconds
      let energy = wind
      arms.forEach((arm, index) => {
        const gust = wind * (Math.sin(clock * .7 + arm.phase) + Math.sin(clock * 1.9 + arm.phase * 2.3) * .5)
        arm.speed += (gust * .55 - arm.speed * .42) * seconds
        arm.group.rotation.y += arm.speed * seconds
        const rest = index === 0 ? extra * .42 : 0
        arm.tiltSpeed += ((rest + gust * .05 - arm.tilt) * 9 - arm.tiltSpeed * 1.5) * seconds
        arm.tilt += arm.tiltSpeed * seconds
        arm.group.rotation.z = arm.tilt
        energy += Math.abs(arm.speed) + Math.abs(arm.tiltSpeed) + Math.abs(rest - arm.tilt)
      })
      return energy > .006
    },
  }
}

function matter(): Study {
  const object = new THREE.Group()
  const around = 260
  const across = 64
  const points: number[] = []
  const uvs: number[] = []
  const index: number[] = []
  for (let step = 0; step <= around; step++) {
    const turn = step / around * Math.PI * 2
    const size = .5 + .16 * Math.sin(turn + .6)
    const twist = turn * .75
    const radius = 1.12 + .12 * Math.cos(turn * 2)
    for (let corner = 0; corner <= across; corner++) {
      const angle = corner / across * Math.PI * 2
      // A square with soft edges, turned three quarters of the way round the loop.
      const soft = (Math.abs(Math.cos(angle)) ** 3.2 + Math.abs(Math.sin(angle)) ** 3.2) ** (-1 / 3.2)
      const wide = Math.cos(angle + twist) * soft * size
      const deep = Math.sin(angle + twist) * soft * size
      points.push(Math.cos(turn) * (radius + wide * .8), Math.sin(turn) * (radius * 1.16 + wide * .8), deep)
      uvs.push(step / around * 8, corner / across * 2)
    }
  }
  for (let step = 0; step < around; step++) for (let corner = 0; corner < across; corner++) {
    const here = step * (across + 1) + corner
    const ahead = here + across + 1
    index.push(here, ahead, here + 1, ahead, ahead + 1, here + 1)
  }
  const form = new THREE.BufferGeometry()
  form.setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
  form.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2))
  form.setIndex(index)
  form.computeVertexNormals()

  const surfaces = {
    bronze: { colors: ["#7a5230", "#35594b"], metalness: .92, rough: .52, smooth: .13, bump: .6 },
    steel: { colors: ["#6f3a24", "#3a2019"], metalness: .35, rough: .95, smooth: .55, bump: 1.6 },
    marble: { colors: ["#efeae2", "#b9b4ae"], metalness: 0, rough: .72, smooth: .12, bump: .25 },
    concrete: { colors: ["#cdb9aa", "#7e6459"], metalness: 0, rough: .98, smooth: .6, bump: 2.2 },
  } satisfies Record<string, { colors: [string, string]; metalness: number; rough: number; smooth: number; bump: number }>
  const maps = new Map(Object.entries(surfaces).map(([id, { colors }]) => {
    const map = noiseTexture(colors as [string, string], 1, id === "concrete" ? .7 : 1.6)
    map.colorSpace = THREE.SRGBColorSpace
    return [id, map]
  }))
  const skin = new THREE.MeshStandardMaterial()
  const body = mesh(form, skin)
  body.position.y = 2.1
  body.rotation.y = -.35
  const plinth = mesh(new THREE.BoxGeometry(1.9, .62, 1.5), new THREE.MeshStandardMaterial({ color: "#b9b0a4", roughness: .95 }), -.02)
  plinth.userData.fixed = true
  object.add(body, plinth)
  let chosen: keyof typeof surfaces = "bronze"
  let polish = .5
  const dress = () => {
    const { metalness, rough, smooth, bump } = surfaces[chosen]
    const map = maps.get(chosen) ?? null
    skin.map = map
    skin.bumpMap = map
    skin.bumpScale = bump * (1 - polish)
    skin.metalness = metalness
    skin.roughness = THREE.MathUtils.lerp(rough, smooth, polish)
    skin.needsUpdate = true
  }
  dress()
  return {
    object,
    set(id, value) {
      if (id === "matter" && String(value) in surfaces) chosen = value as keyof typeof surfaces
      if (id === "polish") polish = Number(value) / 100
      dress()
    },
  }
}

export function createStudy(id: StudyId): Study {
  switch (id) {
    case "drum": return drum()
    case "courtyard": return courtyard()
    case "ring": return ringFloor()
    case "mobile": return mobile()
    case "matter": return matter()
  }
}
