import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HalfFloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  PMREMGenerator,
  RGBADepthPacking,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Shape,
  Vector2,
  Vector3,
  Vector4,
  VSMShadowMap,
  WebGLRenderer,
  WebGLRenderTarget,
  type WebGLProgramParametersWithUniforms,
} from 'three'
import { primaryMonogram, type Point } from '../brand/geometry'
import { mix, smooth } from '../motion/easing'
import type { Quality } from './capability'

/** Espessura do conjunto montado; as lâminas dividem esse espaço. */
const DEPTH = 27
const REST = { x: 0.16, y: -0.56 }
/** Centro do vão do A: é por ali que a câmera atravessa o símbolo. */
const GATE = { x: -7, y: -14 }
/** Distância da parede que recebe a sombra */
const WALL = -27

export interface Pose {
  /** Segundos desde o início, para o movimento ambiente */
  time: number
  /** 0 = só fragmentos, 1 = monograma construído */
  built: number
  /** 0 = lâminas juntas, 1 = abertas em profundidade */
  open: number
  /** 0 = câmera em repouso, 1 = câmera do outro lado do símbolo */
  travel: number
  /** Desvio da rotação de repouso */
  tiltX: number
  tiltY: number
  /** Luz: posição de -0.5 a 0.5 na tela */
  lightX: number
  lightY: number
  /** Posição da borda do plano índigo no topo da tela, em pixels */
  cut: number
}

/** Quadrado da página em que o monograma é enquadrado, em pixels da tela da cena. */
export interface Frame {
  x: number
  y: number
  size: number
}

export interface Sculpture {
  render: (pose: Pose, frame: Frame) => void
  resize: (width: number, height: number, density: number) => void
  /** Troca o vidro por esmalte quando a máquina não acompanha. */
  simplify: () => void
  dispose: () => void
}

const center = ([x, y]: Point) => [x - primaryMonogram.width / 2, primaryMonogram.height / 2 - y] as const

function extrude(points: readonly Point[], depth: number, bevel: number) {
  const shape = new Shape()
  points.forEach((point, i) => {
    const [x, y] = center(point)
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
  })
  return geometry.translate(0, 0, -(depth - bevel * 2) / 2)
}

/** Sequência fixa: o mesmo campo de fragmentos em toda visita. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function inside(x: number, y: number, points: readonly Point[]) {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

/** Fragmentos: paralelogramos com a inclinação do símbolo, que vão do campo à superfície dele. */
function createFragments(count: number) {
  const random = seeded(8161)
  const geometry = new InstancedBufferGeometry()
  // Um corte 2:1, a menor parte reconhecível do monograma.
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([-1, -1, 0, 0, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
  )
  const target = new Float32Array(count * 3)
  const field = new Float32Array(count * 3)
  const seed = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const accent = random() < 0.2
    const { points } = primaryMonogram.pieces[accent ? 1 : 0]
    let x = 0
    let y = 0
    do {
      x = random() * primaryMonogram.width
      y = random() * primaryMonogram.height
    } while (!inside(x, y, points))
    const [tx, ty] = center([x, y])
    target.set([tx, ty, (random() - 0.5) * DEPTH], i * 3)
    // Um tubo ao redor do eixo da câmera: denso perto do símbolo, livre no caminho do olhar.
    const angle = random() * Math.PI * 2
    const radius = 14 + random() ** 0.7 * 92
    field.set([Math.cos(angle) * radius * 1.35, Math.sin(angle) * radius * 0.8, -150 + random() * 330], i * 3)
    seed.set([random(), random(), random(), accent ? 1 : 0], i * 4)
  }
  geometry.setAttribute('aTarget', new InstancedBufferAttribute(target, 3))
  geometry.setAttribute('aField', new InstancedBufferAttribute(field, 3))
  geometry.setAttribute('aSeed', new InstancedBufferAttribute(seed, 4))
  geometry.instanceCount = count
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uBuilt: { value: 0 },
      uQuiet: { value: 0 },
      uTurn: { value: new Vector2() },
      uLight: { value: new Vector3(-0.4, 0.5, 0.75) },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aTarget;
      attribute vec3 aField;
      attribute vec4 aSeed;
      uniform float uTime, uBuilt, uQuiet;
      uniform vec2 uTurn;
      varying vec3 vNormalW;
      varying float vAccent;
      varying float vFar;

      mat3 rotX(float a) { float s = sin(a), c = cos(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
      mat3 rotY(float a) { float s = sin(a), c = cos(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }

      void main() {
        // Cada fragmento parte em um momento; os da base do símbolo chegam primeiro.
        float order = clamp(aSeed.x * .55 + (aTarget.y + 26.) / 52. * .45, 0., 1.);
        float k = smoothstep(order * .62, order * .62 + .38, uBuilt);
        float ease = k * k * (3. - 2. * k);

        vec3 drift = vec3(
          sin(uTime * .21 + aSeed.y * 40.),
          cos(uTime * .17 + aSeed.x * 40.),
          sin(uTime * .13 + aSeed.z * 40.)
        ) * 3.2;
        mat3 turn = rotX(uTurn.x) * rotY(uTurn.y);
        vec3 from = aField + drift;
        vec3 to = turn * aTarget;
        vec3 path = mix(from, to, ease);
        // Chegam em arco, e não em linha reta.
        path.xy += vec2(-path.y, path.x) * sin(ease * 3.14159) * .22;

        float spin = (1. - ease) * (uTime * (.25 + aSeed.z * .5) + aSeed.y * 6.283);
        mat3 pose = turn * rotX(spin) * rotY(spin * .7 + aSeed.x * 6.283 * (1. - ease));
        // Somem dentro da lâmina ao chegar; uma parte nunca pousa e fica como poeira.
        float stay = step(.86, aSeed.y);
        float size = mix(.35, 1.5, aSeed.z * aSeed.z) * (1. - smoothstep(.82, 1., ease) * (1. - stay));
        if (stay > .5) path = mix(path, from, ease);

        // Com o texto em cena, a poeira fica só do lado da escultura.
        vec4 middle = projectionMatrix * viewMatrix * modelMatrix * vec4(path, 1.);
        size *= mix(1., smoothstep(.0, .3, middle.x / middle.w), uQuiet);

        vec4 world = modelMatrix * vec4(path + pose * (position * size), 1.);
        vNormalW = pose * vec3(0., 0., 1.);
        vAccent = aSeed.w;
        vec4 view = viewMatrix * world;
        vFar = smoothstep(330., 120., -view.z);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLight;
      varying vec3 vNormalW;
      varying float vAccent;
      varying float vFar;
      void main() {
        vec3 n = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
        float lit = max(dot(n, normalize(uLight)), 0.);
        // Quase apagado de lado, claro quando encara a luz: brilho de lâmina, e não de partícula.
        vec3 ice = mix(vec3(.016, .022, .09), vec3(.86, .9, 1.), pow(lit, 1.6));
        vec3 indigo = mix(vec3(.03, .045, .2), vec3(.27, .34, 1.), pow(lit, 2.));
        gl_FragColor = vec4(mix(ice, indigo, vAccent) * mix(.25, 1., vFar), 1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  return { mesh, geometry, material }
}

/** Fundo em tela cheia: obsidiana, luz e o plano índigo com o corte 2:1. */
function createBackdrop() {
  const geometry = new PlaneGeometry(2, 2)
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uSize: { value: new Vector2(1, 1) },
      uDensity: { value: 1 },
      uCut: { value: 0 },
      uLight: { value: new Vector2() },
      uDark: { value: new Color('#0b0d10') },
      uIndigo: { value: new Color('#8d9eff') },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: /* glsl */ `
      uniform vec2 uSize, uLight;
      uniform float uCut, uDensity;
      uniform vec3 uDark, uIndigo;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 p = vec2(vUv.x, 1. - vUv.y) * uSize;
        // Distância até a borda, medida na perpendicular, para o corte sair nítido.
        float edge = (p.x - (uCut - p.y * .5)) * .8944;
        float plane = smoothstep(-.6, .6, edge * uDensity);
        vec2 q = (p / uSize - .5 - uLight * .7) * vec2(uSize.x / uSize.y, 1.);
        float glow = exp(-dot(q, q) * 1.7);
        vec3 dark = uDark * (1. + glow * 1.3);
        // O plano recebe a mesma luz e escurece rente ao corte, como papel dobrado.
        vec3 indigo = uIndigo * (.8 + glow * .26) * (1. - .1 * exp(-max(edge, 0.) / 60.));
        // Cobrindo a tela inteira, volta à cor exata da marca para emendar com a página.
        float flood = smoothstep(uSize.x * .1, -uSize.x * .05, uCut - uSize.y * .5);
        indigo = mix(indigo, uIndigo, flood);
        vec3 color = mix(dark, indigo, plane);
        color *= 1. + (hash(gl_FragCoord.xy) - .5) * .035 * (1. - flood);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, geometry, material }
}

/** Estúdio: faixas de luz em uma sala escura. É o que desenha os reflexos nas lâminas. */
function createStudio(renderer: WebGLRenderer) {
  const studio = new Scene()
  const box = new BoxGeometry()
  const made: { dispose: () => void }[] = [box]
  const panel = (color: string, power: number, position: Point3, scale: Point3, side?: typeof BackSide) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), ...(side && { side }) })
    const mesh = new Mesh(box, material)
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    mesh.lookAt(0, 0, 0)
    studio.add(mesh)
    made.push(material)
  }
  panel('#20242e', 1, [0, 0, 0], [40, 40, 40], BackSide)
  panel('#ffffff', 14, [-9, 9, 9], [3, 15, 0.2])
  panel('#ffffff', 7, [10, 4, 10], [1.4, 12, 0.2])
  panel('#8d9eff', 9, [14, -3, -5], [7, 12, 0.2])
  panel('#8d9eff', 3, [0, -13, 4], [16, 5, 0.2])
  panel('#ffffff', 4, [0, 15, -3], [14, 5, 0.2])
  const pmrem = new PMREMGenerator(renderer)
  const target = pmrem.fromScene(studio, 0.012)
  pmrem.dispose()
  made.forEach((item) => item.dispose())
  return target
}
type Point3 = [number, number, number]

/** Devolve o controle ao navegador entre etapas pesadas. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

/**
 * Rejeita quando o WebGL não está disponível; quem chama mantém a imagem.
 * A montagem é fatiada e os shaders compilam em paralelo para não travar a página.
 */
export async function createSculpture(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  quality: Quality,
  { backdrop: withBackdrop = true } = {},
): Promise<Sculpture> {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap
  await pause()

  const scene = new Scene()
  const environment = createStudio(renderer)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.85
  await pause()

  const key = new DirectionalLight('#ffffff', 1.1)
  key.castShadow = true
  key.shadow.mapSize.set(quality.shadow, quality.shadow)
  key.shadow.radius = quality.glass ? 18 : 9
  key.shadow.blurSamples = quality.glass ? 14 : 8
  key.shadow.normalBias = 0.12
  Object.assign(key.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 40, far: 240 })
  const rim = new DirectionalLight('#8d9eff', 5)
  rim.position.set(90, 16, 6)
  // Luz de mão: acompanha o ponteiro rente à face e desenha o degradê do metal.
  const hand = new PointLight('#ffffff', 5200, 0, 2)
  const back = new PointLight('#aab6ff', 9000, 0, 2)
  back.position.set(62, -8, -4)
  scene.add(key, rim, hand, back)

  // A construção avança como um corte 2:1 que varre o símbolo de baixo para cima.
  // O recorte entra nos shaders por aqui, e não por clippingPlanes: com ele o Three.js
  // compila uma variante no primeiro quadro, e isso travaria a página.
  const sweep = new Plane()
  const cutPlane = { value: new Vector4() }
  const clipping = {
    onBeforeCompile(shader: WebGLProgramParametersWithUniforms) {
      shader.uniforms.uCut = cutPlane
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'varying vec3 vCut;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvCut = (modelMatrix * vec4(transformed, 1.)).xyz;')
      shader.fragmentShader = shader.fragmentShader.replace(
        'void main() {',
        'varying vec3 vCut;\nuniform vec4 uCut;\nvoid main() {\nif (dot(vCut, uCut.xyz) + uCut.w < 0.) discard;',
      )
    },
  }
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, ...clipping })
  const front = new MeshPhysicalMaterial({
    color: '#eef0f6',
    roughness: 0.38,
    metalness: 0.35,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
    ...clipping,
  })
  const body = new MeshStandardMaterial({ color: '#8a93ad', roughness: 0.32, metalness: 0.92, ...clipping })
  const enamel = new MeshPhysicalMaterial({
    color: '#5a70f5',
    emissive: '#1c2fb0',
    emissiveIntensity: 0.5,
    roughness: 0.24,
    metalness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    ...clipping,
  })
  const glass = new MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.05,
    transmission: 1,
    thickness: 9,
    ior: 1.3,
    dispersion: 3,
    attenuationColor: '#5a70fa',
    attenuationDistance: 15,
    specularIntensity: 1,
    envMapIntensity: 1.5,
    ...clipping,
  })

  const mark = new Group()
  const [base, accent] = primaryMonogram.pieces
  const thickness = DEPTH / quality.layers
  const bladeGeometry = extrude(base.points, thickness * 0.62, 0.3)
  const armGeometry = extrude(accent.points, DEPTH, 0.7)
  const blades = Array.from({ length: quality.layers }, (_, i) => {
    const blade = new Mesh(bladeGeometry, i === quality.layers - 1 ? front : body)
    blade.castShadow = blade.receiveShadow = true
    blade.customDepthMaterial = depth
    mark.add(blade)
    return blade
  })
  const arm = new Mesh(armGeometry, enamel)
  arm.castShadow = true
  arm.customDepthMaterial = depth
  mark.add(arm)
  scene.add(mark)

  const wallGeometry = new PlaneGeometry(420, 420)
  const wallMaterial = new ShadowMaterial({ color: '#0d1562', opacity: 0.5, depthWrite: false })
  const wall = new Mesh(wallGeometry, wallMaterial)
  wall.position.z = WALL
  wall.receiveShadow = true
  scene.add(wall)

  const fragments = createFragments(quality.fragments)
  const backdrop = createBackdrop()
  if (withBackdrop) scene.add(backdrop.mesh, fragments.mesh)

  const camera = new PerspectiveCamera(24, 1, 4, 700)
  const normal = new Vector3()
  const origin = new Vector3()
  let width = 1
  let height = 1

  const render: Sculpture['render'] = (pose, frame) => {
    const { open, travel, built } = pose
    if (glassReady && (built < 0.55 || travel > 0.9)) {
      arm.material = glass
      glassReady = false
    }
    const settle = 1 - travel
    const step = mix(thickness, 27, open)
    blades.forEach((blade, i) => {
      const offset = i - (blades.length - 1) / 2
      // Durante a construção as lâminas chegam uma a uma, de trás para a frente.
      const late = Math.max(0, 1 - built * 1.25 + (i / blades.length) * 0.25)
      blade.position.z = offset * (step + late * late * 13)
      blade.rotation.z = offset * open * settle * 0.02
    })
    arm.position.set(open * 5, open * 4, open * 34)
    arm.rotation.set(open * 0.5, open * 0.7, 0)

    const breathe = Math.sin(pose.time * 0.5)
    // Alinhado ao vão antes de tocar a primeira lâmina.
    const upright = smooth(Math.min(1, travel * 3.5))
    mark.rotation.set(
      mix(REST.x + pose.tiltX + breathe * 0.012, 0, upright),
      mix(REST.y + pose.tiltY + Math.cos(pose.time * 0.37) * 0.03, 0, upright),
      0,
    )
    mark.position.y = breathe * 0.5 * settle
    mark.updateMatrixWorld()

    normal.set(-1, -2, 0).normalize()
    origin.set(0, mix(-44, 48, built), 0)
    sweep.setFromNormalAndCoplanarPoint(normal, origin).applyMatrix4(mark.matrixWorld)
    cutPlane.value.set(sweep.normal.x, sweep.normal.y, sweep.normal.z, sweep.constant)

    hand.position.set(-24 + pose.lightX * 110, 30 - pose.lightY * 90, 46)
    key.position.set(-46 + pose.lightX * 90, 62 - pose.lightY * 60, 118)
    scene.environmentRotation.set(pose.lightY * 0.5, pose.lightX * 1.3 + pose.time * 0.015, 0)
    wallMaterial.opacity = 0.5 * built * Math.max(0, 1 - open * 2.2)
    wall.visible = wallMaterial.opacity > 0.01

    camera.position.set(mix(7, GATE.x, upright), mix(-7, GATE.y, upright), mix(236, -170, travel))
    camera.setViewOffset(frame.size, frame.size, -frame.x, -frame.y, width, height)

    const f = fragments.material.uniforms
    f.uTime.value = pose.time
    f.uBuilt.value = built
    f.uQuiet.value = Math.max(built, 0.7) * Math.max(0, 1 - open * 3)
    f.uTurn.value.set(mark.rotation.x, mark.rotation.y)
    f.uLight.value.set(-0.4 + pose.lightX, 0.5 - pose.lightY, 0.75)
    const b = backdrop.material.uniforms
    b.uCut.value = pose.cut
    b.uLight.value.set(pose.lightX * 0.5 + 0.12, pose.lightY * 0.5 - 0.08)
    renderer.render(scene, camera)
  }

  const resize: Sculpture['resize'] = (w, h, density) => {
    width = w
    height = h
    renderer.setPixelRatio(density)
    renderer.setSize(w, h, false)
    backdrop.material.uniforms.uSize.value.set(w, h)
    backdrop.material.uniforms.uDensity.value = density
  }
  resize(8, 8, 1)
  mark.updateMatrixWorld()
  await renderer.compileAsync(scene, camera)

  // O vidro desenha a cena duas vezes, com shaders próprios para cada passagem. Compila em
  // paralelo, fora do caminho, e entra enquanto o braço ainda não apareceu na construção.
  let glassReady = false
  let compiling = Promise.resolve()
  const prepareGlass = async () => {
    const pass = new WebGLRenderTarget(1, 1, { type: HalfFloatType })
    arm.material = glass
    renderer.setRenderTarget(pass)
    const behind = renderer.compileAsync(scene, camera)
    renderer.setRenderTarget(null)
    const through = renderer.compileAsync(scene, camera)
    arm.material = enamel
    await Promise.all([behind, through])
    pass.dispose()
    glassReady = true
  }
  // Sem compilação paralela (Firefox), preparar o vidro travaria a página: fica o esmalte.
  if (quality.glass && renderer.extensions.has('KHR_parallel_shader_compile')) compiling = prepareGlass()

  return {
    render,
    resize,
    simplify() {
      glassReady = false
      arm.material = enamel
    },
    // O Three.js consulta os materiais até o fim da compilação: liberar antes disso gera erro.
    async dispose() {
      await compiling
      ;[bladeGeometry, armGeometry, wallGeometry, fragments.geometry, backdrop.geometry].forEach((g) => g.dispose())
      ;[front, body, enamel, glass, depth, wallMaterial, fragments.material, backdrop.material].forEach((m) => m.dispose())
      environment.dispose()
      key.dispose()
      renderer.dispose()
    },
  }
}
