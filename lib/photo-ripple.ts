/** Hover ripple: cursor speed is painted into a fading flow map that bends the photo and splits its colours. */
const RIPPLE = {
  intensity: 1.5,
  bend: 0.035,
  split: 0.011,
  radius: 0.32,
  fade: 0.97,
  maxSpeed: 0.5,
  flowSize: 256,
  /** Keep drawing this long after the cursor leaves, until the ripple has faded. */
  lingerMs: 2500,
} as const;

const FRAME_MS = 1000 / 60;

const VERTEX = `#version 300 es
out vec2 v;
void main() {
  v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v * 2. - 1., 0, 1);
}`;

const FLOW = `#version 300 es
precision highp float;
uniform sampler2D previous;
uniform vec2 pointer, velocity;
uniform float aspect, fade;
in vec2 v;
out vec4 color;
void main() {
  vec2 flow = texture(previous, v).xy * fade;
  vec2 d = v - pointer;
  d.x *= aspect;
  float stamp = smoothstep(${RIPPLE.radius}, 0., length(d));
  color = vec4(mix(flow, velocity, stamp * stamp), 0, 1);
}`;

const PHOTO = `#version 300 es
precision highp float;
uniform sampler2D photo, flowMap;
uniform vec2 crop, offset;
uniform float idleSplit, intensity;
in vec2 v;
out vec4 color;
vec3 pick(vec2 uv) { return texture(photo, clamp(uv, 0., 1.) * crop + offset).rgb; }
void main() {
  vec2 flow = texture(flowMap, v).xy * intensity;
  vec2 uv = v - flow * ${RIPPLE.bend};
  vec2 split = flow * ${RIPPLE.split} + vec2(idleSplit, 0);
  color = vec4(pick(uv + split).r, pick(uv).g, pick(uv - split).b, 1);
}`;

type Buffer = { texture: WebGLTexture; framebuffer: WebGLFramebuffer };
type Point = { x: number; y: number };

const ZERO: Point = { x: 0, y: 0 };
const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
const mixPoint = (a: Point, b: Point, amount: number): Point => ({ x: mix(a.x, b.x, amount), y: mix(a.y, b.y, amount) });

function createProgram(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  return { program, at: (name: string) => gl.getUniformLocation(program, name) };
}

function createTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function createBuffer(gl: WebGL2RenderingContext): Buffer {
  const texture = createTexture(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, RIPPLE.flowSize, RIPPLE.flowSize, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  return { texture, framebuffer };
}

type Source = HTMLImageElement | HTMLVideoElement;

const isVideo = (source: Source): source is HTMLVideoElement => source instanceof HTMLVideoElement;
const sizeOf = (source: Source) => isVideo(source)
  ? { width: source.videoWidth, height: source.videoHeight }
  : { width: source.naturalWidth, height: source.naturalHeight };

/** The moving cover once it shows, or the still. Null until there is something to draw. */
function sourceIn(element: HTMLElement): Source | null {
  const video = element.querySelector<HTMLVideoElement>("video[data-started]");
  if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return video;
  const image = element.querySelector("img");
  return image?.complete && image.naturalWidth ? image : null;
}

/** The part of the image shown by `object-fit: cover`, in bottom-up texture coordinates. */
function coverCrop(image: Source) {
  const { width, height } = sizeOf(image);
  const ratio = width / height / (image.clientWidth / image.clientHeight);
  const [px, py] = getComputedStyle(image).objectPosition.split(" ").map((value) => parseFloat(value) / 100);
  return ratio > 1
    ? { crop: { x: 1 / ratio, y: 1 }, offset: { x: (1 - 1 / ratio) * px, y: 0 } }
    : { crop: { x: 1, y: ratio }, offset: { x: 0, y: (1 - ratio) * (1 - py) } };
}

/** One canvas and WebGL context, moved to whichever photo is hovered. Null when unsupported. */
function createRenderer(strength: number) {
  const intensity = RIPPLE.intensity * strength;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.ripple = "";
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;
  const flow = createProgram(gl, FLOW);
  const photo = createProgram(gl, PHOTO);
  if (!flow || !photo) return null;

  const image = createTexture(gl);
  let read = createBuffer(gl);
  let write = createBuffer(gl);
  let host: HTMLElement | null = null;
  let moving: HTMLVideoElement | null = null;
  let view = { crop: { x: 1, y: 1 }, offset: ZERO };
  let hovering = false;
  let leftAt = 0;
  let frame = 0;
  let lastFrame = 0;
  let cursor = ZERO;
  let pointer = ZERO;
  let push = ZERO;
  let velocity = ZERO;
  let idleSplit = 0;
  let last = { x: 0, y: 0, time: 0 };

  function place(element: HTMLElement, event: PointerEvent): Point {
    const box = element.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: 1 - (event.clientY - box.top) / box.height };
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    host = null;
    moving = null;
    hovering = false;
    canvas.remove();
  }

  function upload(source: Source) {
    gl!.bindTexture(gl!.TEXTURE_2D, image);
    gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
  }

  function mount(element: HTMLElement, source: Source) {
    stop();
    host = element;
    // Before the first draw, which would otherwise count as an ended hover and stop at once.
    hovering = true;
    const density = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(element.clientWidth * density);
    canvas.height = Math.round(element.clientHeight * density);
    view = coverCrop(source);
    moving = isVideo(source) ? source : null;
    upload(source);
    for (const { framebuffer } of [read, write]) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer);
      gl!.clearColor(0, 0, 0, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    }
    push = velocity = ZERO;
    idleSplit = 0;
    lastFrame = performance.now();
    draw(lastFrame);
    element.append(canvas);
  }

  function draw(now: number) {
    if (!host || !gl || !flow || !photo) return;
    if (!hovering && now - leftAt > RIPPLE.lingerMs) return stop();
    const frames = Math.min(64, Math.max(1, now - lastFrame)) / FRAME_MS;
    lastFrame = now;
    // Per-60Hz-frame easing, corrected so 120Hz screens feel the same.
    const ease = (amount: number) => 1 - (1 - amount) ** frames;

    push = mixPoint(push, ZERO, ease(0.1));
    velocity = mixPoint(velocity, push, ease(0.12));
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed > RIPPLE.maxSpeed) velocity = mixPoint(ZERO, velocity, RIPPLE.maxSpeed / speed);
    pointer = mixPoint(pointer, cursor, ease(0.35));
    idleSplit = mix(idleSplit, hovering ? intensity / host.clientWidth : 0, ease(0.06));

    gl.useProgram(flow.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, write.framebuffer);
    gl.viewport(0, 0, RIPPLE.flowSize, RIPPLE.flowSize);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, read.texture);
    gl.uniform1i(flow.at("previous"), 0);
    gl.uniform2f(flow.at("pointer"), hovering ? pointer.x : -9, hovering ? pointer.y : -9);
    gl.uniform2f(flow.at("velocity"), velocity.x, velocity.y);
    gl.uniform1f(flow.at("aspect"), canvas.width / canvas.height);
    gl.uniform1f(flow.at("fade"), RIPPLE.fade ** frames);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [read, write] = [write, read];

    // The canvas hides the video, so it has to keep up with it. Seeking briefly leaves no frame.
    if (moving && moving.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) upload(moving);

    gl.useProgram(photo.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, read.texture);
    gl.uniform1i(photo.at("photo"), 0);
    gl.uniform1i(photo.at("flowMap"), 1);
    gl.uniform2f(photo.at("crop"), view.crop.x, view.crop.y);
    gl.uniform2f(photo.at("offset"), view.offset.x, view.offset.y);
    gl.uniform1f(photo.at("idleSplit"), idleSplit);
    gl.uniform1f(photo.at("intensity"), intensity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);

    frame = requestAnimationFrame(draw);
  }

  function enter(element: HTMLElement, event: PointerEvent) {
    const source = sourceIn(element);
    if (!source || gl!.isContextLost()) return;
    // A video that started under the cursor takes over from its still.
    if (host === element && moving === (isVideo(source) ? source : null)) hovering = true;
    else mount(element, source);
    last = { x: event.clientX, y: event.clientY, time: performance.now() };
    cursor = pointer = place(element, event);
  }

  function move(element: HTMLElement, event: PointerEvent) {
    const videoStarted = !moving && element.querySelector("video[data-started]") !== null;
    if (host !== element || !hovering || videoStarted) return enter(element, event);
    const now = performance.now();
    const elapsed = Math.max(16, now - last.time);
    push = mixPoint(push, { x: (event.clientX - last.x) / elapsed, y: -(event.clientY - last.y) / elapsed }, 0.25);
    last = { x: event.clientX, y: event.clientY, time: now };
    cursor = place(element, event);
  }

  function leave(element: HTMLElement) {
    if (host !== element) return;
    hovering = false;
    leftAt = performance.now();
  }

  function dispose() {
    stop();
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }

  // Fall back to the plain photo underneath if the GPU drops the context.
  canvas.addEventListener("webglcontextlost", stop);
  window.addEventListener("resize", stop);
  return { enter, move, leave, isLost: () => gl.isContextLost(), dispose: () => { window.removeEventListener("resize", stop); dispose(); } };
}

/** Adds the ripple to every `[data-photo]` frame inside `root`. */
export function attachRipple(root: HTMLElement, strength: number) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => undefined;
  let renderer: ReturnType<typeof createRenderer> | undefined;
  const listeners = new AbortController();
  const { signal } = listeners;

  for (const photo of root.querySelectorAll<HTMLElement>("[data-photo]")) {
    // Created on first hover, so pages nobody hovers never pay for a WebGL context.
    // Created again if the GPU dropped the old one; null means unsupported, so don't retry.
    const current = () => {
      if (renderer?.isLost()) {
        renderer.dispose();
        renderer = undefined;
      }
      if (renderer === undefined) renderer = createRenderer(strength);
      return renderer;
    };
    photo.addEventListener("pointerenter", (event) => current()?.enter(photo, event), { signal });
    photo.addEventListener("pointermove", (event) => current()?.move(photo, event), { signal });
    photo.addEventListener("pointerleave", () => renderer?.leave(photo), { signal });
  }

  return () => {
    listeners.abort();
    renderer?.dispose();
  };
}
