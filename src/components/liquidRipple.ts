// The canvas only covers the moving lens. Transparent pixels show the original
// uniform photo underneath, including when the animation comes to rest.
const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }`;

const fragment = `
precision highp float;
uniform sampler2D casual;
uniform vec2 size, center, drift, imageSize;
uniform float radius, time, strength, halfSide, focusX;
void main() {
  vec2 local = (gl_FragCoord.xy - vec2(halfSide)) * vec2(1., -1.);
  vec2 pixel = center + local;
  vec2 delta = local / radius;
  float r = length(delta);
  if (r > 1.45) { gl_FragColor = vec4(0.); return; }
  vec2 normal = delta / max(r, .001);
  float angle = atan(normal.y, normal.x + .0001);
  float edge = r + .028*sin(3.*angle + time*2.) + .018*cos(5.*angle - time*3.)
                 + dot(normal, drift)*.28;
  float wave = sin(29.*edge - time*6.);
  float band = exp(-14.*(edge - .91)*(edge - .91));
  float alpha = 1. - smoothstep(.77, 1.13, edge + .04*wave);
  vec2 offset = normal * wave * band * radius * .025;
  // Match object-fit: cover; object-position: horizontal focus, 15% vertical.
  vec2 uv = (pixel + (imageSize-size)*vec2(focusX,.15) + offset) / imageSize;
  vec3 color = texture2D(casual, uv).rgb;
  float glint = pow(max(0.,wave), 5.) * band;
  color += .19*glint;
  gl_FragColor = vec4(color, strength * max(alpha, .24*glint));
}`;

export function createRipple(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  focusX = 100, zoom = 100,
) {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: false,
    antialias: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const location = (key: string) => gl.getUniformLocation(program, key);
  gl.uniform1f(location("focusX"), focusX / 100);
  const center = location("center"),
    drift = location("drift"),
    radius = location("radius");
  const time = location("time"),
    strength = location("strength");
  let frame = 0,
    last = 0,
    intensity = 0,
    active = false;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  // Diâmetro de 4,5 cm em unidades CSS (96 px por polegada).
  const radiusCssPx = (2.25 * 96) / 2.54 * 100 / zoom;
  // O shader só atua até 1,45 raios. Mover uma textura pequena em vez
  // de pintar um canvas do tamanho do ecrã a cada frame.
  const side = Math.ceil(3 * radiusCssPx);
  const pixels = Math.ceil(side * Math.min(devicePixelRatio, 1.5));
  const scale = pixels / side;
  const radiusPx = radiusCssPx * scale;
  canvas.style.width = canvas.style.height = `${side}px`;
  canvas.width = canvas.height = pixels;
  gl.viewport(0, 0, pixels, pixels);
  gl.uniform1f(location("halfSide"), pixels / 2);
  let w = 0, h = 0;
  const resize = new ResizeObserver(([entry]) => {
    w = entry.contentRect.width * scale;
    h = entry.contentRect.height * scale;
    gl.uniform2f(location("size"), w, h);
    const cover = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    gl.uniform2f(location("imageSize"), image.naturalWidth * cover, image.naturalHeight * cover);
  });
  resize.observe(image);

  const draw = (now: number) => {
    const dt = Math.min(64, now - last);
    last = now;
    const follow = 1 - Math.exp(-dt / 60);
    x += (targetX - x) * follow;
    y += (targetY - y) * follow;
    intensity += (Number(active) - intensity) * (1 - Math.exp(-dt / 115));
    const r = radiusPx * (0.45 + 0.55 * intensity);
    const dx = targetX - x,
      dy = targetY - y;
    const length = Math.max(r, Math.hypot(dx, dy), 1);
    canvas.style.transform = `translate3d(${x / scale - side / 2}px, ${y / scale - side / 2}px, 0)`;
    gl.uniform2f(center, x, y);
    gl.uniform2f(drift, dx / length, dy / length);
    gl.uniform1f(radius, Math.max(1, r));
    gl.uniform1f(time, now / 1000);
    gl.uniform1f(strength, intensity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = active || intensity > 0.003 ? requestAnimationFrame(draw) : 0;
  };
  return {
    move(u: number, v: number) {
      if (!w || !h) return;
      targetX = u * w;
      targetY = v * h;
      active = true;
      if (!frame) {
        x = targetX;
        y = targetY;
        frame = requestAnimationFrame(draw);
      }
    },
    leave() {
      active = false;
    },
    dispose() {
      cancelAnimationFrame(frame);
      canvas.width = canvas.height = 1;
      resize.disconnect();
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
