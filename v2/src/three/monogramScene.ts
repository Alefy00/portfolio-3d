import {
  ACESFilmicToneMapping,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShadowMaterial,
  Shape,
  VSMShadowMap,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { primaryMonogram, type Point } from '../brand/geometry'

// O monograma como um conjunto de lâminas: camadas que se separam e se montam.
const LAYERS = 9
const THICKNESS = 1.9
const REST_GAP = 1.25
const OPEN_GAP = 3.5
const REST = { x: 0.16, y: -0.56 }
/** Distância da parede que recebe a sombra e dá lugar ao objeto na página. */
const WALL = -27

export interface MonogramScene {
  /** spread: 0 = montado, 1 = lâminas abertas. x e y: desvio da rotação. */
  render: (spread: number, x: number, y: number) => void
  resize: (width: number, height: number) => void
  dispose: () => void
}

function extrude(points: readonly Point[]) {
  const shape = new Shape()
  points.forEach(([x, y], i) => {
    const px = x - primaryMonogram.width / 2
    const py = primaryMonogram.height / 2 - y
    if (i === 0) shape.moveTo(px, py)
    else shape.lineTo(px, py)
  })
  return new ExtrudeGeometry(shape, {
    depth: THICKNESS,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    bevelOffset: -0.3,
    bevelSegments: 3,
  })
}

/** Devolve o controle ao navegador entre etapas pesadas. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

/**
 * Rejeita quando o WebGL não está disponível; quem chama mantém a imagem.
 * A montagem é fatiada e os shaders compilam em paralelo para não travar a página.
 */
export async function createMonogramScene(canvas: HTMLCanvasElement): Promise<MonogramScene> {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: true,
  })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  // Sombra das lâminas entre si e na parede: é o que dá peso ao conjunto.
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap

  await pause()

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.03).texture
  scene.environment = environment
  scene.environmentIntensity = 0.5
  room.dispose()
  pmrem.dispose()
  await pause()

  const key = new DirectionalLight('#ffffff', 1.9)
  key.position.set(-46, 62, 118)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 22
  key.shadow.blurSamples = 20
  key.shadow.blurSamples = 16
  key.shadow.normalBias = 0.12
  Object.assign(key.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 40, far: 240 })
  // Contraluz na cor da marca: desenha as bordas das lâminas de trás.
  const rim = new DirectionalLight('#8d9eff', 6)
  rim.position.set(90, 16, 6)
  const low = new DirectionalLight('#8d9eff', 1.6)
  low.position.set(10, -70, 40)
  // Luz próxima: cai com a distância e cria o degradê na face da frente.
  const near = new PointLight('#ffffff', 9000)
  near.position.set(-34, 38, 52)
  scene.add(key, rim, low, near)

  // Cerâmica na frente, metal obsidiana nas lâminas e índigo esmaltado no destaque.
  const front = new MeshPhysicalMaterial({
    color: '#f1f2f5',
    roughness: 0.5,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
  })
  const body = new MeshStandardMaterial({ color: '#1a1d26', roughness: 0.38, metalness: 0.7 })
  const accent = new MeshPhysicalMaterial({
    color: '#3450d8',
    roughness: 0.32,
    metalness: 0.15,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  })

  const mark = new Group()
  const layers: Group[] = []
  const [baseGeometry, accentGeometry] = primaryMonogram.pieces.map((piece) => extrude(piece.points))
  for (let i = 0; i < LAYERS; i++) {
    const layer = new Group()
    layer.add(new Mesh(baseGeometry, i === LAYERS - 1 ? front : body), new Mesh(accentGeometry, accent))
    for (const mesh of layer.children) mesh.castShadow = mesh.receiveShadow = true
    layers.push(layer)
    mark.add(layer)
  }
  scene.add(mark)
  const wallGeometry = new PlaneGeometry(260, 260)
  const wallMaterial = new ShadowMaterial({ color: '#10196b', opacity: 0.5 })
  const wall = new Mesh(wallGeometry, wallMaterial)
  wall.position.z = WALL
  wall.receiveShadow = true
  scene.add(wall)

  const camera = new PerspectiveCamera(24, 1, 10, 600)
  camera.position.set(7, -7, 236)
  await renderer.compileAsync(scene, camera)

  return {
    render(spread, x, y) {
      const step = THICKNESS + REST_GAP + (OPEN_GAP - REST_GAP) * spread
      layers.forEach((layer, i) => {
        layer.position.z = (i - (LAYERS - 1) / 2) * step - THICKNESS / 2
      })
      mark.rotation.set(REST.x + x, REST.y + y, 0)
      renderer.render(scene, camera)
    },
    resize(width, height) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    },
    dispose() {
      baseGeometry.dispose()
      accentGeometry.dispose()
      wallGeometry.dispose()
      ;[front, body, accent, wallMaterial].forEach((material) => material.dispose())
      environment.dispose()
      key.dispose()
      renderer.dispose()
    },
  }
}
