export function paintKitchen(el: HTMLCanvasElement, slots: number[][], belt = false, venue = 0) {
  const w = document.documentElement.clientWidth,
    h = document.documentElement.clientHeight,
    m = Math.min(w / 1440, h / 900)
  const s = Math.min(devicePixelRatio, 2)
  el.width = w * s
  el.height = h * s
  let c = el.getContext('2d')!
  c.scale(s, s)
  function rect(x: number, y: number, W: number, H: number, fill: string | CanvasGradient, r = 0) {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, W, H, r)
    c.fill()
  }
  function oval(x: number, y: number, a: number, b: number, col: string | CanvasGradient) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    c.fill()
  }
  function grad(y: number, h: number, ...cols: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    cols.forEach((a, i) => g.addColorStop(i / (cols.length - 1), a))
    return g
  }
  let seed = 388
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  c.save()
  c.scale(w / 1440, h / 900)
  const horizon = w / h < 1 ? 281 : 335

  // Defocused late-night studio: city through the window, neon and practical lights.
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  rect(0, 0, 1440, 460, grad(0, 380, '#121122', '#271c30', '#432639'))
  rect(0, 0, 640, 360, grad(0, 340, '#11152d', '#363064', '#744761'))
  for (let x = -35; x < 626; ) {
    const y = 68 + rand() * 155,
      ww = 46 + rand() * 86
    rect(x, y, ww, 320, rand() > 0.5 ? '#101426' : '#1a1a37')
    for (let a = 8; a < ww - 12; a += 18)
      for (let b = y + 15; b < 348; b += 23) {
        if (rand() > 0.53) continue
        const col = ['#ffbe73', '#88d4ff', '#f980a4', '#705ee9'][Math.floor(rand() * 4)]
        rect(x + a, b, 8, 10, col + 'a5')
      }
    x += ww + 5
  }
  for (let x = 92; x < 650; x += 253) rect(x, 0, 20, 355, '#100f1d')
  for (let x = 665; x < 1440; x += 31) rect(x, 0, 6, 390, '#0c0a1b60')
  glow(1193, 228, 342, '#9844729d')
  rect(956, 264, 500, 23, '#130e14')
  rect(974, 267, 493, 4, '#ff957a')
  rect(943, 112, 498, 13, '#180f16')
  for (let x = 988; x < 1390; x += 45) {
    const h = 45 + rand() * 49
    rect(x, 110 - h, 32, h, '#362942', 5)
    rect(x, 100 - h, 32, 10, '#a37354')
  }
  // Table lamp with amber shade.
  glow(852, 208, 197, '#fa773a79')
  rect(844, 181, 12, 121, '#372133', 4)
  oval(850, 303, 54, 11, '#100f18')
  c.beginPath()
  c.moveTo(806, 133)
  c.lineTo(892, 133)
  c.lineTo(923, 217)
  c.lineTo(775, 217)
  c.closePath()
  c.fillStyle = grad(133, 84, '#b75d3c', '#ffc681', '#ffe0a0')
  c.fill()
  oval(849, 216, 75, 9, '#ffdfa1')
  glow(854, 226, 128, '#ffad4e7c')
  // Hanging vines and a plant frame the two sides.
  for (const [x, y] of [
    [45, 321],
    [1370, 304],
    [683, 328],
  ]) {
    for (let i = 0; i < 19; i++) {
      c.save()
      c.translate(x, y)
      c.rotate(rand() * 2.5 - 1.25)
      oval(1, -64, 10 + rand() * 16, 34 + rand() * 77, ['#244147', '#161f28', '#375244', '#24373e'][i % 4])
      c.restore()
    }
    rect(x - 41, y - 54, 82, 74, '#332134', 13)
  }
  if (venue === 1) {
    // Chrome-edged booth and checkerboard tiles behind the counter.
    rect(0,0,1440,360,grad(0,350,'#12172a','#263446','#692033'))
    for (let i=0;i<36;i++) for(let j=0;j<2;j++)
      rect(i*40,170+j*40,40,40,(i+j)%2 ? '#c9aca0' : '#221f30')
    for(let i=0;i<12;i++)
      rect(i*120,242,118,112,grad(242,112,'#bd4652','#812539','#47162b'),20)
    rect(0,230,1440,10,'#c29e95')
    rect(0,156,1440,6,'#59f6ed')
    for (const x of [80,420,980,1320]) {
      rect(x-3,0,6,73,'#030310')
      oval(x,78,58,38,'#b62a3f')
      oval(x,95,60,9,'#ffdb9c')
      glow(x,97,116,'#ff6e339e')
    }
  } else if (venue === 2) {
    rect(0,0,1440,370,grad(0,340,'#180f19','#622128','#2c1519'))
    for(let x=10;x<1440;x+=210){
      rect(x,0,180,340,'#1c131b')
      for(let j=0;j<5;j++) for(let k=0;k<8;k++)
        rect(x+6+j*34,k*45,28,38,'#694039')
    }
    rect(470,18,500,126,'#281c16',8)
    rect(478,26,484,110,'#926135',4)
    rect(482,30,476,102,'#201f1c',4)
    for(const x of [115,340,1100,1325]){
      const y=x===340||x===1100?162:112
      rect(x-4,0,8,y,'#120c12')
      glow(x,y,180,'#ff472197')
      oval(x,y,68,87,grad(y-87,174,'#92191a','#ff5c2a','#8b131a'))
      for(let k=-3;k<=3;k++)rect(x-52,y+k*19,104,3,'#81140b9a')
      rect(x-32,y-86,64,10,'#eab456')
      rect(x-32,y+78,64,10,'#eab456')
      rect(x-6,y+88,12,54,'#ffc356')
    }
  } else if (venue===3) {
    rect(0,0,1440,360,grad(0,360,'#271332','#66304b','#322039'))
    for(const x of [160,430,1010,1280]){
      for(const [r,col] of [[119,'#aa693b'],[111,'#112136']] as const){
        rect(x-r,166,r*2,198,col)
        oval(x,167,r,r*.85,col)
        oval(x,104,r*.61,56,col)
      }
      const y=x===160||x===1280?172:122
      rect(x-2,0,4,y,'#cd8834')
      glow(x,y,138,'#ff8228d7')
      oval(x,y,41,63,grad(y-60,118,'#873a11','#ffc65e','#9d370d'))
      oval(x,y,32,48,'#ffdf85')
      for(let j=-2;j<=2;j++)rect(x+j*14-2,y-32,4,64,'#89401f')
      for(const dy of [-34,34])rect(x-38,y+dy,76,7,'#702e15',3)
      for(let i=0;i<=22;i++) oval(x-132+i*12,21+38*Math.sin(i*Math.PI/22),9,11,i%4?'#f29320':'#a51f45')
    }
    for(const x of [586,854])for(let j=0;j<11;j++)oval(x,18*j,6,9,j%2?'#e18513':'#f7c341')
    for(let j=0;j<26;j++)oval(720+99*Math.cos(j*.242),101+87*Math.sin(j*.242),8,7,'#d78a3459')
  } else if (venue===4) {
    rect(0,0,1440,361,grad(0,360,'#132642','#386175','#c06442'))
    for(let x=0;x<1440;x+=97){
      const y=48+54*Math.sin(Math.PI*x/1440)
      rect(x,y,82,78,['#e83b70','#ffa628','#1fb2ad','#994baf'][x/97%4],8)
      oval(x+41,y+38,14,16,'#231d365c')
      for(let i=0;i<6;i++)oval(x+8+i*13,y+76,7,11,'#faca85')
    }
    for(const x of [120,345,1095,1320]){
      const y=160+rand()*70
      rect(x-19,y,38,210,'#113832',18)
      for(const d of [-1,1]){
        rect(x+d*54-13,y+38,26,77,'#143832',14)
        rect(x+Math.min(-3,d*54),y+95,57,24,'#143832',12)
      }
    }
  } else if (venue===5) {
    rect(0,0,1440,365,grad(0,310,'#101629','#c87950','#452337'))
    for(let x=0;x<1440;x+=85)rect(x,0,8,340,'#251620')
    for(let y=20;y<340;y+=58)rect(0,y,1440,6,'#251620')
    for(let i=0;i<8;i++){
      rect(i*180,0,172,161,'#192943',6)
      oval(i*180+86,78,29,29,'#d5c6a7')
      oval(i*180+86,78,22,22,'#192943')
    }
    for(const x of [176,1264]){
      glow(x,160,210,'#ff923196')
      rect(x-54,63,108,183,grad(63,183,'#ae5426','#ffde94','#cc6d31'),45)
      for(let k=0;k<11;k++)rect(x-50,88+k*14,100,3,'#a95023')
    }
  }
  if (!venue) {
  // A steaming bowl sign in the back of the studio.
  glow(1160, 192, 153, '#ff326b9c')
  c.save()
  c.translate(1150, 190)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.shadowBlur = 16
  c.shadowColor = '#ff1668'
  c.lineWidth = 6
  c.strokeStyle = '#ff75a6'
  const bowl = new Path2D(
    'M-65 0L65 0Q54 49 12 49H-12Q-54 49-65 0 M-26 54H26 M-28 -15C-44 -29 -17 -33 -31 -47 M-3 -15C-20 -29 10 -37 -4 -55 M19 -15L65 -60 M34 -14L81 -43',
  )
  c.stroke(bowl)
  c.strokeStyle = '#ffede6'
  c.lineWidth = 2
  c.stroke(bowl)
  c.restore()
  }
  for (let x = 25; x < 700; x += 51) {
    const y = 38 + 74 * sinPi(x / 693)
    glow(x, y, 38, '#ff973dd9')
    oval(x, y, 7, 8, '#ffe8af')
  }
  function sinPi(n: number) {
    return Math.sin(Math.PI * n)
  }
  c.restore()
  c.save()
  c.filter = 'blur(' + Math.max(2.5, m * 4 * s) + 'px)'
  c.drawImage(el, -7, -5, w + 14, h + 10)
  c.restore()
  c.save()
  c.scale(w / 1440, h / 900)
  rect(0, 0, 1440, horizon, grad(0, horizon, '#07081771', '#10101c10', '#0b081962'))
  for (let i = 0; i < 34; i++) {
    const x = rand() * 643,
      y = 154 + rand() * 171,
      r = rand() * 8 + 2
    const col = ['#ffb776', '#ffa1b2', '#80bcff'][i % 3]
    glow(x, y, r * 2.7, col + '42')
    oval(x, y, r, r, col + '52')
  }

  const tops = [
    ['#321922','#67332a','#4d2523','#2b171c'],
    ['#242336','#433140','#362233','#251525'],
    ['#241619','#573126','#392021','#211319'],
    ['#422826','#85513a','#653a2d','#301b1c'],
    ['#18363b','#336061','#23414a','#10202d'],
    ['#443028','#89543b','#65402a','#2c2020'],
  ]
  rect(0, horizon, 1440, 900, grad(horizon, 610, ...tops[venue]))
  glow(701, 553, 580, venue === 3 ? '#ffa02242' : '#f5944d62')
  let row = horizon
  for (let i = 0; i < 9; i++) {
    const H = 33 + i * 16
    rect(0, row, 1440, H, i % 2 ? '#1f0e133d' : '#f4a76d08')
    rect(0, row, 1440, 2.4, '#13081483')
    rect(0, row + 2, 1440, 1, '#ffd9bd38')
    for (let j = 0; j < 220; j++) {
      const x = rand() * 1670 - 300,
        y = row + rand() * H
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 120, y + rand() * 8 - 4, x + 205, y - 3, x + 214 + rand() * 280, y)
      c.strokeStyle = rand() > 0.44 ? '#12081226' : '#ef9a6419'
      c.lineWidth = rand() * 2
      c.stroke()
    }
    row += H
  }
  const vignette = c.createRadialGradient(720, 405, 292, 720, 405, 820)
  vignette.addColorStop(0, '#07061b00')
  vignette.addColorStop(1, '#08051999')
  rect(0, 0, 1440, 900, vignette)
  c.restore()
  if (belt) {
    const y = h * slots[1][1],
      r = slots[1][2]
    rect(
      0,
      y - 0.55 * r,
      w,
      1.23 * r,
      grad(
        y - 0.55 * r,
        1.23 * r,
        '#d99b56',
        '#362531',
        '#1f1f28',
        '#383444',
        '#26202d',
        '#d99b56',
        '#332532',
      ),
    )
    rect(0, y + 0.57 * r, w, 0.024 * r, '#ffcf74')
  }
  const plates = document.getElementById('plates') as HTMLCanvasElement
  plates.width = w * s
  plates.height = h * s
  c = plates.getContext('2d')!
  c.scale(s, s)
  const moving = document.createElement('canvas')
  const size = slots[1][2]
  moving.width = Math.ceil(2.8 * size * s)
  moving.height = Math.ceil(1.6 * size * s)
  for (const [i, [x0, y0, r]] of slots.entries()) {
    if (belt && i >= 2) continue
    const fixed = c
    const sprite = belt && i === 1
    if (sprite) {
      c = moving.getContext('2d')!
      c.scale(s, s)
    }
    const x = sprite ? moving.width / 2 / s : x0 * w,
      y = sprite ? moving.height / 2 / s : y0 * h
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    c.shadowColor = '#08030be3'
    c.shadowBlur = r * 0.14
    c.shadowOffsetY = r * 0.09
    c.shadowOffsetX = r * 0.04
    oval(0, 0.047, 1, 0.373, '#120e16')
    c.shadowColor = 'transparent'
    oval(0, 0.03, 1, 0.374, grad(-0.37, 0.74, '#211923', '#443339', '#1b141b'))
    oval(0, 0, 1, 0.377, grad(-0.37, 0.74, '#c7a58b', '#574452', '#a27857'))
    oval(0, 0, 0.952, 0.344, '#d59a62')
    oval(0, 0, 0.937, 0.333, grad(-0.32, 0.69, '#58505a', '#36343b', '#48404a'))
    oval(0, 0.006, 0.817, 0.286, grad(-0.28, 0.57, '#201820', '#48404b', '#786069'))
    oval(0, 0.04, 0.77, 0.246, grad(-0.2, 0.54, '#2d252e', '#413844'))
    c.restore()
    c = fixed
  }
  const rail = document.getElementById('rail') as HTMLCanvasElement
  rail.width = w * s
  rail.height = h * s
  const rc = rail.getContext('2d')!
  rc.scale(s, s)
  return (shift: number, active = -1) => {
    if (!belt) return
    const y = slots[1][1] * h
    rc.clearRect(0, y - size, w, size * 2.1)
    rc.fillStyle = '#0d0c1566'
    for (let x = (-shift * w) % (size * 0.3); x < w; x += size * 0.3)
      rc.fillRect(x, y - size * 0.46, 2, size * 0.98)
    for (let i = 1; i <= 5; i++) {
      if (i === active) {
        rc.beginPath()
        rc.ellipse(slots[i][0] * w, y, size * 1.03, size * 0.42, 0, 0, Math.PI * 2)
        rc.lineWidth = Math.max(2, size * 0.045)
        rc.strokeStyle = '#ffce75'
        rc.stroke()
      }
      rc.drawImage(
        moving,
        slots[i][0] * w - moving.width / 2 / s,
        y - moving.height / 2 / s,
        moving.width / s,
        moving.height / s,
      )
    }
  }
}
