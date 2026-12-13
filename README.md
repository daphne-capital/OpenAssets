# OpenAssets

Browse **1,242 CC0 game assets in 40 packs** from [Ant Games](https://antgames.ai/assets/). Find 3D models, sprites, backgrounds, icons, portraits, textures, music and sound effects by genre and type.

[Visual library](https://antgames.ai/assets/) · [Pack index](index.json) · [Full catalog](catalog.json) · [Agent guide](llms.txt) · [CC0 1.0](LICENSE.txt)

<a href="packs/sci-fi-backgrounds.md"><img height="118" src="https://antgames.ai/assets/previews/sci-fi-backgrounds/ringed-planet.webp" alt="Ringed planet"></a>
<a href="packs/fantasy-sprites.md"><img height="118" src="https://antgames.ai/assets/previews/fantasy-sprites/frost-stag.webp" alt="Frost stag"></a>
<a href="packs/casual-models.md"><img height="118" src="https://antgames.ai/assets/previews/casual-models/fox.webp" alt="Fox"></a>

## Search and download

With Node.js 22 or newer you can search offline. Cloning gets you the catalog, guides and command-line tool. Only `fetch` downloads media from Ant Games. No package installation or API key is required.

```sh
git clone https://github.com/daphne-capital/OpenAssets.git
cd OpenAssets
node tools/assets.mjs packs --genre fantasy --json
node tools/assets.mjs search fox --genre casual --type model --max-triangles 20000 --limit 3 --json
node tools/assets.mjs search stag --type sprite --transparent --json
node tools/assets.mjs show casual-models/fox --json
node tools/assets.mjs fetch casual-models/fox fantasy-sprites/frost-stag --out my-game/assets
```

The tool checks the size and SHA-256 digest of each download, reuses matching files and refuses to replace a different file. Paths are relative to the directory where you run the command. See `node tools/assets.mjs --help` for format, size, duration and decoder filters. Run `npm test` to check the catalog and CLI offline.

For web access, choose a collection in the [small index](https://antgames.ai/assets/index.json) and follow its `manifest` URL. Each entry has a stable ID, dimensions or technical details, a download URL, a SHA-256 checksum and its license.

## Companion projects

- [OpenGames](https://github.com/daphne-capital/OpenGames) is the 2D and 3D browser game engine. With both repositories side by side, run `node tools/assets.mjs fetch casual-models/fox --out games/<slug>/assets` from OpenGames. Replace `<slug>` with your game folder name.
- [OpenVFX](https://github.com/daphne-capital/OpenVFX) is the Rust visual effects project and searchable catalog of effect ideas.

## Browse by genre and type

| Genre | Asset type | Files | Manifest |
| --- | --- | ---: | --- |
| Adventure | [Backgrounds](packs/adventure-backgrounds.md) | 14 | [JSON](https://antgames.ai/assets/adventure-backgrounds/index.json) |
| Adventure | [Music](packs/adventure-music.md) | 12 | [JSON](https://antgames.ai/assets/adventure-music/index.json) |
| Adventure | [Sound effects](packs/adventure-sounds.md) | 15 | [JSON](https://antgames.ai/assets/adventure-sounds/index.json) |
| Adventure | [Icons](packs/adventure-icons.md) | 25 | [JSON](https://antgames.ai/assets/adventure-icons/index.json) |
| Adventure | [Sprites](packs/adventure-sprites.md) | 3 | [JSON](https://antgames.ai/assets/adventure-sprites/index.json) |
| Adventure | [Textures](packs/adventure-textures.md) | 5 | [JSON](https://antgames.ai/assets/adventure-textures/index.json) |
| Adventure | [3D models](packs/adventure-models.md) | 8 | [JSON](https://antgames.ai/assets/adventure-models/index.json) |
| Arcade | [Sound effects](packs/arcade-sounds.md) | 15 | [JSON](https://antgames.ai/assets/arcade-sounds/index.json) |
| Casual | [3D models](packs/casual-models.md) | 111 | [JSON](https://antgames.ai/assets/casual-models/index.json) |
| Casual | [Icons](packs/casual-icons.md) | 281 | [JSON](https://antgames.ai/assets/casual-icons/index.json) |
| Casual | [Portraits](packs/casual-portraits.md) | 12 | [JSON](https://antgames.ai/assets/casual-portraits/index.json) |
| Casual | [Music](packs/casual-music.md) | 15 | [JSON](https://antgames.ai/assets/casual-music/index.json) |
| Casual | [Sprites](packs/casual-sprites.md) | 270 | [JSON](https://antgames.ai/assets/casual-sprites/index.json) |
| Casual | [Backgrounds](packs/casual-backgrounds.md) | 2 | [JSON](https://antgames.ai/assets/casual-backgrounds/index.json) |
| Fantasy | [Sprites](packs/fantasy-sprites.md) | 46 | [JSON](https://antgames.ai/assets/fantasy-sprites/index.json) |
| Fantasy | [Icons](packs/fantasy-icons.md) | 57 | [JSON](https://antgames.ai/assets/fantasy-icons/index.json) |
| Fantasy | [Backgrounds](packs/fantasy-backgrounds.md) | 13 | [JSON](https://antgames.ai/assets/fantasy-backgrounds/index.json) |
| Fantasy | [3D models](packs/fantasy-models.md) | 4 | [JSON](https://antgames.ai/assets/fantasy-models/index.json) |
| Fantasy | [Portraits](packs/fantasy-portraits.md) | 2 | [JSON](https://antgames.ai/assets/fantasy-portraits/index.json) |
| Fantasy | [Music](packs/fantasy-music.md) | 4 | [JSON](https://antgames.ai/assets/fantasy-music/index.json) |
| Horror | [Sprites](packs/horror-sprites.md) | 6 | [JSON](https://antgames.ai/assets/horror-sprites/index.json) |
| Horror | [Music](packs/horror-music.md) | 1 | [JSON](https://antgames.ai/assets/horror-music/index.json) |
| Sci-fi | [Backgrounds](packs/sci-fi-backgrounds.md) | 42 | [JSON](https://antgames.ai/assets/sci-fi-backgrounds/index.json) |
| Sci-fi | [Portraits](packs/sci-fi-portraits.md) | 11 | [JSON](https://antgames.ai/assets/sci-fi-portraits/index.json) |
| Sci-fi | [3D models](packs/sci-fi-models.md) | 20 | [JSON](https://antgames.ai/assets/sci-fi-models/index.json) |
| Sci-fi | [Textures](packs/sci-fi-textures.md) | 15 | [JSON](https://antgames.ai/assets/sci-fi-textures/index.json) |
| Sci-fi | [Icons](packs/sci-fi-icons.md) | 28 | [JSON](https://antgames.ai/assets/sci-fi-icons/index.json) |
| Sci-fi | [Sound effects](packs/sci-fi-sounds.md) | 11 | [JSON](https://antgames.ai/assets/sci-fi-sounds/index.json) |
| Sci-fi | [Sprites](packs/sci-fi-sprites.md) | 123 | [JSON](https://antgames.ai/assets/sci-fi-sprites/index.json) |
| Sci-fi | [UI elements](packs/sci-fi-ui.md) | 2 | [JSON](https://antgames.ai/assets/sci-fi-ui/index.json) |
| Sci-fi | [Music](packs/sci-fi-music.md) | 17 | [JSON](https://antgames.ai/assets/sci-fi-music/index.json) |
| Simulation | [Music](packs/simulation-music.md) | 8 | [JSON](https://antgames.ai/assets/simulation-music/index.json) |
| Simulation | [Sound effects](packs/simulation-sounds.md) | 14 | [JSON](https://antgames.ai/assets/simulation-sounds/index.json) |
| Simulation | [Backgrounds](packs/simulation-backgrounds.md) | 2 | [JSON](https://antgames.ai/assets/simulation-backgrounds/index.json) |
| Simulation | [3D models](packs/simulation-models.md) | 6 | [JSON](https://antgames.ai/assets/simulation-models/index.json) |
| Simulation | [Sprites](packs/simulation-sprites.md) | 1 | [JSON](https://antgames.ai/assets/simulation-sprites/index.json) |
| Simulation | [Icons](packs/simulation-icons.md) | 5 | [JSON](https://antgames.ai/assets/simulation-icons/index.json) |
| Strategy | [Icons](packs/strategy-icons.md) | 12 | [JSON](https://antgames.ai/assets/strategy-icons/index.json) |
| Strategy | [3D models](packs/strategy-models.md) | 2 | [JSON](https://antgames.ai/assets/strategy-models/index.json) |
| Strategy | [Music](packs/strategy-music.md) | 2 | [JSON](https://antgames.ai/assets/strategy-music/index.json) |

## Licenses

Ant Games dedicates every asset in this catalog to the public domain under [CC0 1.0 Universal](LICENSE.txt). You can use, modify and redistribute the files, including commercially, without giving credit. See the [Ant Games dedication](NOTICE.txt) and [CC0 summary](https://creativecommons.org/publicdomain/zero/1.0/).

The command-line tool keeps its [MIT license](tools/LICENSE).
