import * as T from 'three'
import { triTable } from 'three/examples/jsm/objects/MarchingCubes.js'
import { recipe, props, texture, firstFilling, fillings } from './foods'
const table = triTable as unknown as Int32Array
const N = 96,
  S = N + 1,
  P = S * S,
  step = 14 / N,
  B = 24
const corner = [0, 1, S + 1, S, P, P + 1, P + 1 + S, P + S]
const from = [0, 1, 3, 0, 4, 5, 7, 4, 0, 1, 2, 3]
const axis = [0, 1, 0, 1, 0, 1, 0, 1, 2, 2, 2, 2],
  delta = [1, S, P]
const local = (i: number) => (i - N / 2) * step
const grid = (x: number) => Math.round(x / step + N / 2)
const cache = new Int32Array(S * P * 3)
const V = T.Vector3
const resistance = props.map((row) => 1.48 * row[2] ** 1.65)
function fracture(id: number, x: number, y: number, z: number) {
  // Stable in local space, including on the next bite after the player rotates the food.
  const style = texture[id]
  if (style === 'fiber')
    return 0.098 * Math.sin(y * 1.82 + x * 0.17 + Math.sin(z * 0.32)) + 0.046 * Math.sin(z * 2.18 + x * 0.22)
  if (style === 'crust' || style === 'crisp') {
    const chip = Math.sin(Math.floor(x / 2) * 9.62 + Math.floor(y / 2) * 3.92 + Math.floor(z / 2) * 7.19)
    return (style === 'crust' ? 0.17 : 0.105) * chip
  }
  if (style === 'crumb') return 0.067 * Math.sin(x * 2.42 + y) * Math.cos(z * 2.1 - y * 1.7)
  if (style === 'fudge') return 0.043 * Math.sin(x * 0.74 - y * 0.45 + z * 0.37)
  return 0
}
export const width = 1.6,
  height = 1.05,
  depth = 1.7
export function outline(x: number, y: number) {
  return 1 + 0.026 * Math.cos(Math.atan2(y, x) * 16)
}
// A small disconnected piece weighs less than a typical bite. Use face connectivity,
// matching the shared edges of the marching-cubes grid.
const fragmentLimit = Math.ceil(3 / step ** 3)
const visited = new Uint8Array(S * P)
const queue = new Int32Array(fragmentLimit + 8)
const neighbors = [1, -1, S, -S, P, -P]
export type Fragment = { center: T.Vector3; material: number; volume: number }
export class Food extends T.Group {
  field = new Float32Array(S * P)
  ids = new Uint8Array(S * P)
  boneDistance?: Float32Array
  blocks = new Map<number, T.Mesh>()
  constructor(
    public kind: number,
    public seed: number,
    public surface: T.Material,
    original?: Food,
    deferred = false,
    readonly stage = 0,
  ) {
    super()
    if (original) {
      this.field.set(original.field)
      this.ids = original.ids
      this.boneDistance = original.boneDistance
      for (const [key, src] of original.blocks) {
        const mesh = new T.Mesh(src.geometry.clone(), surface)
        mesh.userData.food = this
        this.add(mesh)
        this.blocks.set(key, mesh)
      }
      return
    }
    if (!deferred) for (const _ of this.buildSlices()) { /* build immediately */ }
  }
  // Build future belt dishes in small slices between rendered frames.
  *buildSlices() {
    const { kind, seed } = this
    const sample = recipe(kind, seed, this.stage)
    if (kind === 4 || kind === 34 || kind === 40 || kind === 47 || kind === 54) this.boneDistance = new Float32Array(S * P)
    for (let k = 0, i = 0; k <= N; k++) {
      for (let j = 0; j <= N; j++)
        for (let a = 0; a <= N; a++, i++) {
          const [v, id, bone] = sample(local(a), local(j), local(k))
          this.field[i] = v
          if (this.boneDistance) this.boneDistance[i] = bone
          this.ids[i] = id
        }
      yield
    }
    for (let z = 0; z < N; z += B)
      for (let y = 0; y < N; y += B)
        for (let x = 0; x < N; x += B) {
          this.polygonize(x, y, z)
          yield
        }
  }
  updateRegion(lo: number[], hi: number[]) {
    const a = lo.map((v) => Math.max(0, Math.floor((v - 2) / B) * B))
    for (let z = a[2]; z < N && z <= hi[2] + 1; z += B)
      for (let y = a[1]; y < N && y <= hi[1] + 1; y += B)
        for (let x = a[0]; x < N && x <= hi[0] + 1; x += B) this.polygonize(x, y, z)
  }
  polygonize(X: number, Y: number, Z: number) {
    const key = X + Y * S + Z * P,
      f = this.field
    const pos: number[] = [],
      nor: number[] = [],
      ids: number[] = [],
      ind: number[] = [],
      used: number[] = []
    const grad = (i: number, d: number, t: number, h: number) =>
      (1 - t) * (f[i + h] - f[i - h]) + t * (f[i + d + h] - f[i + d - h])
    for (let z = Z; z < Z + B; z++)
      for (let y = Y; y < Y + B; y++) {
        let i = X + y * S + z * P
        for (let x = X; x < X + B; x++, i++) {
          const m =
            (f[i] < 0 ? 1 : 0) |
            (f[i + 1] < 0 ? 2 : 0) |
            (f[i + S + 1] < 0 ? 4 : 0) |
            (f[i + S] < 0 ? 8 : 0) |
            (f[i + P] < 0 ? 16 : 0) |
            (f[i + P + 1] < 0 ? 32 : 0) |
            (f[i + P + S + 1] < 0 ? 64 : 0) |
            (f[i + P + S] < 0 ? 128 : 0)
          if (!m || m === 255) continue
          for (let k = m * 16; table[k] >= 0; k++) {
            const e = table[k],
              a = axis[e],
              o = corner[from[e]],
              j = i + o,
              h = j * 3 + a
            if (!cache[h]) {
              const d = delta[a],
                t = f[j] / (f[j] - f[j + d])
              pos.push(
                local(x + (o % S) + (a === 0 ? t : 0)),
                local(y + (Math.floor(o / S) % S) + (a === 1 ? t : 0)),
                local(z + (o >= P ? 1 : 0) + (a === 2 ? t : 0)),
              )
              nor.push(grad(j, d, t, 1), grad(j, d, t, S), grad(j, d, t, P))
              ids.push(this.ids[f[j] < 0 ? j : j + d])
              used.push(h)
              cache[h] = ids.length
            }
            ind.push(cache[h] - 1)
          }
        }
      }
    used.forEach((i) => (cache[i] = 0))
    const old = this.blocks.get(key)
    if (old) {
      this.remove(old)
      old.geometry.dispose()
      this.blocks.delete(key)
    }
    if (!ind.length) return
    const geo = new T.BufferGeometry()
    // The lookup table uses inward winding for negative interiors.
    geo.setIndex(ind.reverse())
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    const rgb: number[] = [],
      detail: number[] = []
    for (let v = 0; v < ids.length; v++) {
      const id = ids[v]
      const rich = (id >= firstFilling && id < firstFilling + fillings.length) || (id>=48 && id<=51)
      const c = palette[id]
      // Probe the solid around each vertex. Deep bites and creases receive
      // less ambient light than a flat face, even after rotating the food.
      const x = grid(pos[v*3]), y = grid(pos[v*3+1]), z = grid(pos[v*3+2])
      const index = x + y*S + z*P
      let shade = 1
      for (let radius = 4; radius <= 10; radius += 6) {
        const occupied =
          Number(x >= radius && f[index-radius] < 0) + Number(x+radius <= N && f[index+radius] < 0) +
          Number(y >= radius && f[index-radius*S] < 0) + Number(y+radius <= N && f[index+radius*S] < 0) +
          Number(z >= radius && f[index-radius*P] < 0) + Number(z+radius <= N && f[index+radius*P] < 0)
        shade -= Math.max(0, occupied - 3) * .085
      }
      // Blend only occupied samples near a material seam, keeping bite data untouched.
      let red=c.r*4, green=c.g*4, blue=c.b*4, weight=4
      for(const delta of neighbors){
        if(f[index+delta]>=0)continue
        const q=palette[this.ids[index+delta]]
        red+=q.r; green+=q.g; blue+=q.b; weight++
      }
      rgb.push(red*shade/weight,green*shade/weight,blue*shade/weight)
      // The roll shader reconstructs ingredient boundaries from the recipe phase.
      if(this.kind===20){
        detail.push(((this.seed-1)*2.43)%(2*Math.PI),this.seed%2?1:-1,0,0)
        continue
      }
      detail.push(
        [1, 6, 7, 13, 17, 20, 24, 30, 40, 52, 63, 64].includes(id) ? 1 : id === 31 ? .26 : id === 25 ? .39 : 0,
        rich || [3, 4, 8, 10, 14, 18, 27, 29, 44, 45, 46, 47, 53, 54, 55, 56, 58, 59, 62, 65, 66, 67, 68].includes(id) ? 1 : 0,
        this.kind===54 ? Number(id===19) : this.kind===57 ? Number(id===12) : id === 4 ? 1 : id === 25 || id===71 ? -1 : rich ? -2 : 0,
        this.kind===57 ? Number(id===58) : [23,25,31,43].includes(this.kind)?((this.seed-1)*2.43)%(2*Math.PI)+(this.seed%2?0:7):id === 14 ? 1 : texture[id] === 'fiber' ? -1 : 0,
      )
    }
    geo.setAttribute('tint', new T.Float32BufferAttribute(rgb, 3))
    geo.setAttribute('detail', new T.Float32BufferAttribute(detail, 4))
    const mesh = new T.Mesh(geo, this.surface)
    mesh.userData.food = this
    this.add(mesh)
    this.blocks.set(key, mesh)
  }
  private detach(changed: number[], lo: number[], hi: number[]): Fragment[] {
    const f = this.field,
      fragments: Fragment[] = []
    visited.fill(0)
    // Any newly separated component touches a removed sample. Stop flooding once
    // a component reaches the size limit or meets an already verified large region.
    for (const cut of changed) {
      if (f[cut] < 0) continue
      for (const offset of neighbors) {
        const first = cut + offset
        if (visited[first] || !(f[first] < 0)) continue
        let head = 0,
          tail = 1,
          keep = false
        visited[first] = 1
        queue[0] = first
        while (head < tail && !keep) {
          const i = queue[head++]
          if (this.ids[i] === 19) {
            keep = true
            break
          }
          for (const d of neighbors) {
            const j = i + d
            if (!(f[j] < 0)) continue
            if (visited[j] === 2) {
              keep = true
              break
            }
            if (visited[j]) continue
            visited[j] = 1
            queue[tail++] = j
            if (tail >= fragmentLimit) {
              keep = true
              break
            }
          }
        }
        if (keep) {
          for (let n = 0; n < tail; n++) visited[queue[n]] = 2
          continue
        }
        const center = new V(),
          counts = new Uint16Array(props.length)
        let material = 0
        for (let n = 0; n < tail; n++) {
          const i = queue[n],
            x = i % S,
            y = Math.floor(i / S) % S,
            z = Math.floor(i / P)
          const id = this.ids[i]
          if (++counts[id] > counts[material]) material = id
          center.x += local(x)
          center.y += local(y)
          center.z += local(z)
          lo[0] = Math.min(lo[0], x)
          lo[1] = Math.min(lo[1], y)
          lo[2] = Math.min(lo[2], z)
          hi[0] = Math.max(hi[0], x)
          hi[1] = Math.max(hi[1], y)
          hi[2] = Math.max(hi[2], z)
          f[i] = step
        }
        fragments.push({ center: center.divideScalar(tail), material, volume: tail * step ** 3 })
      }
    }
    return fragments
  }
  plan(hit: T.Vector3, forward: T.Vector3, right: T.Vector3, up: T.Vector3) {
    const lo = hit.toArray().map((v) => Math.max(1, grid(v) - 19))
    const hi = hit.toArray().map((v) => Math.min(N - 1, grid(v) + 19))
    const f = this.field,
      amount = new Float64Array(props.length),
      changed: number[] = [],
      next: number[] = []
    const p = new V(),
      q = new V()
    let bone = false
    if (this.boneDistance) {
      // Interpolate at the actual ray hit. Nearest sampling can select adjacent meat on a bevel.
      const coords = hit.toArray().map((v) => v / step + N / 2)
      const [x, y, z] = coords.map(Math.floor)
      const [u, v, w] = coords.map((a) => a - Math.floor(a))
      let distance = 0
      for (let k = 0; k < 2; k++)
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 2; i++) {
            distance +=
              this.boneDistance[x + i + (y + j) * S + (z + k) * P] *
              (i ? u : 1 - u) *
              (j ? v : 1 - v) *
              (k ? w : 1 - w)
          }
      if (distance < step) {
        // The skewer is narrower than the bone chip depth. A direct hit stops here.
        if (this.kind===54) return {bone:true,chip:false,amount,commit:()=>[] as Fragment[]}
        // A small surface chip can never cut through the shaft or remove meat behind it.
        for (let z = lo[2]; z <= hi[2]; z++)
          for (let y = lo[1]; y <= hi[1]; y++)
            for (let x = lo[0]; x <= hi[0]; x++) {
              const i = x + y * S + z * P
              if (this.ids[i] !== 19 || this.boneDistance[i] < -0.28) continue
              p.set(local(x), local(y), local(z)).sub(hit)
              const r = Math.hypot(p.dot(right) / 0.66, p.dot(up) / 0.41, p.dot(forward) / 0.23)
              const dent = Math.min(this.boneDistance[i] + 0.28, (1 - r) * 0.26)
              if (dent > f[i] + 0.001) {
                changed.push(i)
                next.push(dent)
              }
            }
        return {
          bone: true,
          chip: changed.length > 0,
          amount,
          commit: () => {
            for (let i = 0; i < changed.length; i++) f[changed[i]] = next[i]
            if (changed.length) this.updateRegion(lo, hi)
            return [] as Fragment[]
          },
        }
      }
    }
    for (let z = lo[2]; z <= hi[2]; z++)
      for (let y = lo[1]; y <= hi[1]; y++)
        for (let x = lo[0]; x <= hi[0]; x++) {
          const i = x + y * S + z * P
          p.set(local(x), local(y), local(z)).sub(hit)
          const a = p.dot(right) / width,
            b = p.dot(up) / height,
            c = p.dot(forward)
          if (Math.abs(a) > 1.2 || Math.abs(b) > 1.3 || Math.abs(c) > 2.57) continue
          const r = a * a + b * b + (c / depth) ** 2
          if (r > 1.48) continue
          const edge = outline(a, b)
          const id = this.ids[i]
          if (id === 19) {
            if (f[i] < 0 && r < edge * edge) bone = true
            continue
          }
          if (f[i] > 0.16) continue
          // Each traversed layer consumes part of the available penetration, including the crust above meat.
          let drag = 0
          // Only remove the first connected tissue along each sight line.
          let blocked = false,
            entered = false
          if (f[i] < 0.15) {
            for (let s = 2.36; s > 0.13; s -= 0.125) {
              q.copy(p).add(hit).addScaledVector(forward, -s)
              const u = grid(q.x),
                w = grid(q.y),
                l = grid(q.z)
              if (u < 0 || u > N || w < 0 || w > N || l < 0 || l > N) continue
              const j = u + w * S + l * P
              if (f[j] < 0) {
                if (this.ids[j] === 19) {
                  blocked = true
                  break
                }
                if (s <= c) drag += resistance[this.ids[j]] * 0.125
                entered = true
              } else if (entered && f[j] > 0.11) {
                blocked = true
                break
              }
            }
          }
          if (blocked) continue
          const cost = (c + drag) / depth
          // The mouth outline stays fixed. Hard surfaces yield less at its edges.
          const yieldRadius = 1 - 0.2 * props[id][2] ** 2
          const boundary = edge - Math.sqrt((a * a + b * b) / (yieldRadius * yieldRadius) + cost * cost)
          if (boundary < -0.29) continue
          const cut = boundary * 1.15 + fracture(id, x, y, z)
          const v = this.boneDistance ? Math.min(cut, this.boneDistance[i]) : cut
          if (v <= f[i] + 1e-6 || v < -0.24) continue
          changed.push(i)
          next.push(v)
          const occ = (s: number) => Math.min(1, Math.max(0, 0.5 - s / step))
          amount[this.ids[i]] += (occ(f[i]) - occ(v)) * step ** 3
        }
    return {
      amount,
      bone,
      chip: false,
      commit: () => {
        for (let i = 0; i < changed.length; i++) f[changed[i]] = next[i]
        const fragments = this.detach(changed, lo, hi)
        this.updateRegion(lo, hi)
        return fragments
      },
    }
  }
  // A larger scalloped bite for the title-screen burger, through all its layers.
  // Cut through the burger in camera space so the hole follows the entire button.
  menuBite(cx:number,cy:number,rx:number,ry:number) {
    const changed:number[]=[]
    const m=new T.Matrix4().makeRotationFromQuaternion(this.quaternion).elements
    for(let z=1;z<N;z++) for(let y=1;y<N;y++) for(let x=1;x<N;x++) {
      const a=local(x), b=local(y), c=local(z)
      const dx=m[0]*a+m[4]*b+m[8]*c-cx
      const u=dx/(rx*(dx*cx>0 ? 1.24 : 1))
      const v=(m[1]*a+m[5]*b+m[9]*c-cy)/ry
      if (u*u+v*v>2.25) continue
      const cut=ry*(1-Math.hypot(u,v)+.075*Math.cos(12*Math.atan2(v,u)))
      const i=x+y*S+z*P
      if(this.field[i]<0 && cut>=0) changed.push(i)
      this.field[i]=Math.max(this.field[i],cut)
    }
    this.detach(changed,[0,0,0],[N,N,N])
    this.updateRegion([0,0,0],[N,N,N])
  }
  dispose() {
    for (const m of this.blocks.values()) m.geometry.dispose()
  }
}
import { colors } from './foods'
const palette = colors.map((s) => new T.Color('#' + s))
