export function loadGLTF(THREE, gltfLoaderClass, arrayBuffer, onLoad) {
  const loader = new gltfLoaderClass();
  loader.parse(arrayBuffer, '', onLoad);
}
