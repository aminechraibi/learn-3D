import type { ChapterRoadmap, ExtensionTopic } from '../domain/types';

export const ROADMAP: ChapterRoadmap[] = [
  {
    id: 1,
    code: '01',
    title: 'First steps',
    milestone: 1,
    labTitle: 'Move a point between targets, then compare front and side views',
    labId: 'number-line',
    projectTitle: 'Room coordinate markers',
    projectCriterion: 'Place three markers at given coordinates in a room',
    lessons: [
      { id: '01a', title: 'Move a point', status: 'playable' },
      { id: '01b', title: 'Ordered pairs and grids', status: 'playable' },
      { id: '01c', title: 'Depth and XYZ', status: 'playable' },
    ],
  },
  {
    id: 2,
    code: '02',
    title: 'Measuring',
    milestone: 2,
    labTitle: 'Resize a rectangle and reveal its diagonal',
    labId: 'rectangle-diagonal',
    projectTitle: '3–4–5 diagonal ruler',
    projectCriterion: 'Build a ruler that measures a 3–4–5 triangle',
    lessons: [
      { id: '02a', title: 'Fractions and scale', status: 'playable' },
      { id: '02b', title: 'Equations and unknowns', status: 'playable' },
      { id: '02c', title: 'Pythagoras and distance', status: 'playable' },
    ],
  },
  {
    id: 3,
    code: '03',
    title: 'Angles',
    milestone: 2,
    labTitle: 'Link a rotating arm to a unit circle and two graphs',
    labId: 'unit-circle',
    projectTitle: 'Constant-radius orbit',
    projectCriterion: 'Move a point around a circle while preserving radius',
    lessons: [
      { id: '03a', title: 'Degrees and radians', status: 'playable' },
      { id: '03b', title: 'Sine and cosine', status: 'playable' },
      { id: '03c', title: 'Circular motion', status: 'playable' },
    ],
  },
  {
    id: 4,
    code: '04',
    title: 'Vectors',
    milestone: 2,
    labTitle: 'Drag arrows head to tail',
    labId: 'vector-2d',
    projectTitle: 'Constant-speed navigation',
    projectCriterion: 'Navigate to a target at constant speed without overshooting',
    lessons: [
      { id: '04a', title: 'Points versus displacements', status: 'playable' },
      { id: '04b', title: 'Addition and scaling', status: 'playable' },
      { id: '04c', title: 'Length and direction', status: 'playable' },
    ],
  },
  {
    id: 5,
    code: '05',
    title: 'Orientation',
    milestone: 2,
    labTitle: 'Move a light and reverse triangle winding',
    labId: 'orientation-3d',
    projectTitle: 'Face normal inspector',
    projectCriterion: 'Display a unit face normal and detect a degenerate triangle',
    lessons: [
      { id: '05a', title: 'Dot product and angle', status: 'playable' },
      { id: '05b', title: 'Projection', status: 'playable' },
      { id: '05c', title: 'Cross product and normals', status: 'playable' },
    ],
  },
  {
    id: 6,
    code: '06',
    title: 'Matrices',
    milestone: 3,
    labTitle: 'Transform a grid and switch multiplication order',
    labId: 'matrix-grid',
    projectTitle: 'Inverse transform decoder',
    projectCriterion: 'Recover an original point and explain a singular case',
    lessons: [
      { id: '06a', title: 'Basis vectors and linear maps', status: 'playable' },
      { id: '06b', title: 'Matrix multiplication', status: 'playable' },
      { id: '06c', title: 'Determinant and inverse', status: 'playable' },
    ],
  },
  {
    id: 7,
    code: '07',
    title: 'Transforms',
    milestone: 3,
    labTitle: 'Compare local and world axes',
    labId: 'transform-frame',
    projectTitle: 'Hinged door pivot',
    projectCriterion: 'Build a hinged door whose hinge stays fixed',
    lessons: [
      { id: '07a', title: 'Homogeneous points and directions', status: 'playable' },
      { id: '07b', title: 'Translation, rotation, scale', status: 'playable' },
      { id: '07c', title: 'Pivots and parent frames', status: 'playable' },
    ],
  },
  {
    id: 8,
    code: '08',
    title: 'Cameras',
    milestone: 3,
    labTitle: 'Show the camera frustum beside the rendered view',
    labId: 'camera-frustum',
    projectTitle: 'Manual wireframe cube',
    projectCriterion: 'Make a rotating wireframe cube using Canvas and manual projection',
    lessons: [
      { id: '08a', title: 'Camera basis and view inverse', status: 'playable' },
      { id: '08b', title: 'Orthographic and perspective', status: 'playable' },
      { id: '08c', title: 'From camera to screen', status: 'playable' },
    ],
  },
  {
    id: 9,
    code: '09',
    title: 'Meshes',
    milestone: 4,
    labTitle: 'Inspect face indices and build a cylinder',
    projectTitle: 'Procedural closed cylinder',
    projectCriterion: 'Generate a closed cylinder with adjustable segment count',
    lessons: [
      { id: '09a', title: 'Vertices and indexed triangles', status: 'planned' },
      { id: '09b', title: 'Winding and culling', status: 'planned' },
      { id: '09c', title: 'Smooth and flat normals', status: 'planned' },
    ],
  },
  {
    id: 10,
    code: '10',
    title: 'Rasterization',
    milestone: 4,
    labTitle: 'Step through a magnified pixel grid',
    projectTitle: 'Depth-buffered overlap',
    projectCriterion: 'Render overlapping triangles with correct visibility in either draw order',
    lessons: [
      { id: '10a', title: 'Pixels and edge functions', status: 'planned' },
      { id: '10b', title: 'Barycentric interpolation', status: 'planned' },
      { id: '10c', title: 'Depth and perspective correction', status: 'planned' },
    ],
  },
  {
    id: 11,
    code: '11',
    title: 'Light and surfaces',
    milestone: 4,
    labTitle: 'Compare a checker pattern, surface normals and light directions',
    projectTitle: 'Lit textured cube',
    projectCriterion: 'Texture and light a cube without inverted faces',
    lessons: [
      { id: '11a', title: 'Linear color and sRGB', status: 'planned' },
      { id: '11b', title: 'Diffuse and specular terms', status: 'planned' },
      { id: '11c', title: 'UV mapping and filtering', status: 'planned' },
    ],
  },
  {
    id: 12,
    code: '12',
    title: 'GPU programming',
    milestone: 4,
    labTitle: 'Change a uniform and trace one vertex to a pixel',
    projectTitle: 'Wave surface shader',
    projectCriterion: 'Build an adjustable wave surface with safe shader presets',
    lessons: [
      { id: '12a', title: 'Buffers and draw calls', status: 'planned' },
      { id: '12b', title: 'GLSL vertex stage', status: 'planned' },
      { id: '12c', title: 'Fragment stage and uniforms', status: 'planned' },
    ],
  },
  {
    id: 13,
    code: '13',
    title: 'Motion',
    milestone: 5,
    labTitle: 'Scrub a timeline and compare rotations',
    projectTitle: 'Camera rail animation',
    projectCriterion: 'Animate a camera on a curve with smooth orientation',
    lessons: [
      { id: '13a', title: 'Time steps and easing', status: 'planned' },
      { id: '13b', title: 'Bézier curves and tangents', status: 'planned' },
      { id: '13c', title: 'Euler angles, quaternions and SLERP', status: 'planned' },
    ],
  },
  {
    id: 14,
    code: '14',
    title: 'Geometry and simulation',
    milestone: 5,
    labTitle: 'Compare time steps and bounce behavior',
    projectTitle: 'Pickable bouncing sphere',
    projectCriterion: 'Select a moving sphere and simulate a stable bounce',
    lessons: [
      { id: '14a', title: 'Ray intersections and picking', status: 'planned' },
      { id: '14b', title: 'Bounds and collisions', status: 'planned' },
      { id: '14c', title: 'Integration and fixed timesteps', status: 'planned' },
    ],
  },
  {
    id: 15,
    code: '15',
    title: 'Advanced rendering',
    milestone: 5,
    labTitle: 'Compare noisy samples, roughness and render cost',
    projectTitle: 'Worker ray tracer',
    projectCriterion: 'Render a small sphere scene in a worker with cancellation',
    lessons: [
      { id: '15a', title: 'Ray generation and shadows', status: 'planned' },
      { id: '15b', title: 'Reflection and sampling', status: 'planned' },
      { id: '15c', title: 'Physically based materials and environment light', status: 'planned' },
    ],
  },
  {
    id: 16,
    code: '16',
    title: 'Engineering',
    milestone: 5,
    labTitle: 'Compare manual and GPU views with synchronized controls',
    projectTitle: 'Capstone model viewer',
    projectCriterion: 'Deliver an interactive model viewer with measurements, lighting, saved views and a performance report',
    lessons: [
      { id: '16a', title: 'Scene graphs and GLB exchange', status: 'planned' },
      { id: '16b', title: 'Profiling, instancing and level of detail', status: 'planned' },
      { id: '16c', title: 'Renderer comparison', status: 'planned' },
    ],
  },
];

export const EXTENSIONS: ExtensionTopic[] = [
  {
    id: 'ext-skinning',
    title: 'Skeletal animation',
    summary: 'Joint hierarchies, inverse bind matrices, and linear blend skinning.',
  },
  {
    id: 'ext-terrain',
    title: 'Procedural terrain',
    summary: 'Heightfields, value and gradient noise, and slope-based shading.',
  },
  {
    id: 'ext-bvh',
    title: 'Spatial acceleration structures',
    summary: 'Bounding volume hierarchies (BVH) to speed up ray tracing and picking.',
  },
  {
    id: 'ext-webgpu',
    title: 'WebGPU and WGSL',
    summary: 'Modern render pipelines, bind groups, and compute shaders.',
  },
  {
    id: 'ext-gltf',
    title: 'Blender-to-glTF workflows',
    summary: 'Exporting self-contained GLB assets with clean scale, tangents, and PBR maps.',
  },
];

export function getAllRoadmapLessons() {
  return ROADMAP.flatMap((ch) => ch.lessons.map((l) => ({ ...l, chapter: ch })));
}

export function findRoadmapLesson(id: string) {
  for (const ch of ROADMAP) {
    const found = ch.lessons.find((l) => l.id === id);
    if (found) return { lesson: found, chapter: ch };
  }
  return null;
}

export function findRoadmapChapter(chapterId: number) {
  return ROADMAP.find((c) => c.id === chapterId) ?? null;
}
