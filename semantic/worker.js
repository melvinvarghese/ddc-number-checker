// Transformers.js 3.8.1 and ONNX Runtime Web, served alongside the model.
import { env, pipeline } from "./transformers.min.js";

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = new URL("./", self.location.href).href;
env.backends.onnx.wasm.wasmPaths = env.localModelPath;
env.backends.onnx.wasm.numThreads = 1;

async function loadSearch() {
  const [embed, labels, data] = await Promise.all([
    pipeline("feature-extraction", "model", { dtype: "q8", device: "wasm" }),
    fetch("./topics.json").then(response => response.json()),
    fetch("./topics.f32").then(response => response.arrayBuffer())
  ]);
  const vectors = new Float32Array(data);
  if (vectors.length !== labels.length * 384) throw new Error("Invalid topic index");
  return { embed, labels, vectors };
}

let search;
let current;
self.onmessage = async ({ data: { id, subject } }) => {
  current = id;
  try {
    search ??= loadSearch();
    const { embed, labels, vectors } = await search;
    if (id !== current) return;
    const { data: query } = await embed(subject, { pooling: "mean", normalize: true });
    const scores = labels.map(([number, heading], index) => {
      let score = 0;
      const offset = index * query.length;
      for (let i = 0; i < query.length; i++) score += query[i] * vectors[offset + i];
      return { number, heading, score };
    });
    const best = Math.max(...scores.map(item => item.score));
    const matches = scores.filter(item => item.score >= Math.max(0.37, best - 0.09))
      .sort((a, b) => b.score - a.score).slice(0, 10);
    self.postMessage({ id, matches });
  } catch (error) {
    console.warn("Semantic search unavailable", error);
    search = null;
    self.postMessage({ id, error: true });
  }
};
