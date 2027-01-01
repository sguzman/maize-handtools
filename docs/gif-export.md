# Exporting simulation GIFs

Open the [design laboratory](https://sguzman.github.io/maize-handtools/lab/), select a design and adjust its inputs or seed. Choose **Export GIF** in the mechanism simulation panel. The browser downloads a looping GIF and leaves a download link available in the panel.

The export contains the same illustrative schematic as the player, sampled from the current simulation trace. Its title, elapsed time, state and seed are included. The last frame holds briefly to make the result readable. An immediately rejected scenario may contain only two distinct states.

GIFs are generated locally in the browser. No simulation inputs or images are sent to a server by the export feature. The export is a schematic animation, not a recording of the 3D mesh viewer or a physical test. The image does not include the full parameter set. Export the run JSON as well when sharing reproducible results.

## Share on the site

Save the downloaded GIF in `data/gifs/` and commit it to the repository. The site builder copies the data directory to the published site. In a design page under `designs/`, embed the image with an HTML image tag like the following.

```html
<img src="../data/gifs/P04R1-simulation-seed-1701.gif" alt="P04 R1 sheller simulation">
```

Record the design revision, input values and seed alongside the GIF. The animation illustrates the model under those assumptions and does not establish physical reliability.
