# White maize model references

## Visual references

The meshes use procedural geometry. They are not photographs, scans or measured reconstructions of a particular local variety.

- [CIMMYT maize and wheat genebanks](https://www.cimmyt.org/research/genetic-resources/maize-and-wheat-genebanks/) shows examples of maize diversity.
- [CIMMYT's Tabloncillo landrace photograph](https://www.flickr.com/photos/cimmyt/5185925546/) is a reference for pale kernels and the appearance of a Mexican landrace ear.
- [Mexican tropical dent maize ears](https://revistalacampina.mx/2023/08/28/conoce-al-grupo-de-maices-dentados-tropicales/) show several ears with pale kernels and visible variation in row arrangement.
- [White dent seed photographs](https://tomorrowseeds.com/products/silver-king-white-dent-corn) illustrate the shallow crown depression and tapered kernel base. This is a commercial reference for appearance only.

These examples differ in variety, growing conditions, moisture and lighting. They do not identify the user's maize or establish any of the dimensions or material properties used in the mechanical studies.

## Geometry

The default ear uses 12 rows around the cob, with 28 positions along the axis and fewer kernels near the tip. The nominal dimensions, slight cob curvature, irregular row offsets and kernel scale variations are chosen for visualization. The dent form has a broad, shallow crown depression. The flint form has a smoother, more rounded crown. Real white maize includes other shapes and colors.

The exposed kernel has a narrow base, a broad crown and a separate pedicel in the attachment study. The local cob section contains schematic sockets. The kernel section uses simplified pericarp, endosperm and germ regions. Husk blades have curved surfaces, a midrib and parallel veins. The wet and ground stages use swollen kernels, fragments and masa forms.

## Rendering

The viewer uses WebGL 2 instancing, smooth normals, material-dependent lighting and a low-amplitude surface pattern. Repeated kernels share geometry. Camera motion and simulation playback update uniforms without rebuilding the mesh. Redraws are requested only when the view changes. High-detail kernels are used for close views.

When WebGL 2 is unavailable, a lower-detail canvas renderer projects the mesh silhouettes and uses a shaded fill for kernels. It caps redraws at approximately 30 per second. The software view is an approximation and wireframe can be slower.

The [generator](https://github.com/sguzman/maize-handtools/blob/main/tools/make_corn_geometry.py) and [viewer](https://github.com/sguzman/maize-handtools/blob/main/web/corn/mesh.mjs) are reproducible. Run the following checks from the repository root.

```sh
python3 tools/make_corn_geometry.py --check
node tools/test_corn.mjs
node tools/test_corn_viewer.mjs
```

The viewer test records GPU commands and checks instancing, geometry reuse and bounds across all views. It does not measure a real browser's frame rate. Actual frame rate depends on the browser, graphics hardware, screen size and rendering mode.

## What remains unverified

The shapes do not establish the dimensions, attachment strength or fracture behavior of local maize. Photograph representative ears beside a scale and record kernel dimensions, row counts, moisture and variety before fitting these models to a particular lot. See the [mechanical measurement plan](corn-method.md) for the separate force measurements.
