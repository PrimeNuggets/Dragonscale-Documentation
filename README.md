# Dragonscale website

This folder is a standalone static website. Copy the entire folder into its own repository or hosting directory. Its `data/` and `assets/` folders are included snapshots; serving the site requires neither the game project nor Python.

Preview from this folder:

```sh
python -m http.server 8000
```

Open http://localhost:8000. On systems where Python is named `python3`, use that command instead. Any static host can serve this folder as its document root.

## Refresh from the original game

Requires Python 3.10 or newer. From this folder:

```sh
python scripts/export_all.py --game-root "C:/path/to/Pokemon-Dragonscale"
```

On Windows, you can also run `export_all.cmd --game-root "C:/path/to/Pokemon-Dragonscale"`.

This refreshes the seven generated data files and copies the graphics referenced by the site. It preserves manually maintained `data/trainer-blueprint-exports.js`. Graphics are merged; obsolete files are not deleted automatically.

Each `export_*_data.py` script and Windows `.cmd` launcher also accepts `--game-root`. Use `--site-root` to write into another site folder. Individual exporters accept `--output`, relative to the destination site (for example `data/pokemon-data.js`). Input paths are relative to the game root. While this folder is inside the original game, exporters can infer that game root; after moving it, pass `--game-root` explicitly.

To refresh only graphics:

```sh
python scripts/sync_assets.py --game-root "C:/path/to/Pokemon-Dragonscale"
```

Changing the website address may reset browser-local site options.

## Unity integration

Unity should export a snapshot into this site's `data/` and `assets/graphics/` folders. The browser does not need access to the Unity project or its AssetDatabase.

Keep existing species, form, move, ability, item, trainer and type IDs unchanged. The current `data/*-data.js` files define the existing payload shapes and `window.dragonscaleData` keys; a Unity Editor exporter should emit those same shapes and keys. Keep `data/trainer-blueprint-exports.js` in the site as well.

Preserve the current graphics filenames and subfolders (including capitalization and spaces), or update the site's asset paths together with the Unity exporter. The current Python exporters are an adapter for the original game's PBS data; they do not read Unity assets. A Unity Editor exporter/importer is a separate integration step.
