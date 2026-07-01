# KinkyEditor — Visual Mod Studio for Kinky Dungeon

<div align="center">

![Version](https://img.shields.io/badge/version-0.5.4-purple)
![License](https://img.shields.io/badge/license-MIT-blue)
![Electron](https://img.shields.io/badge/electron-34.5.8-47848F)

**Create mods for Kinky Dungeon without writing code**

[Features](#features) • [Download](#download) • [Getting Started](#getting-started) • [Documentation](#documentation)

</div>

---

## 🎨 Features

- **Visual No-Code Editor** — Create restraints, models, text keys, and settings panels without touching code
- **Modern UI** — Beautiful glassmorphism design with smooth animations
- **Auto Code Generation** — Automatically generates `.ks` scripts and `mod.json` manifests
- **ZIP Export** — Package your mod in the correct format for Kinky Dungeon
- **Import Existing Mods** — Load and edit existing mods from ZIP files
- **Asset Management** — Layer-based view showing model-to-sprite mappings with missing file detection
- **Desktop Launcher** — Launch the game and access Mods folder directly (Electron version)
- **Templates** — Start with blank mod, restraint mod, settings panel, or text mod templates

## 📦 Download

### Desktop App (Recommended)

Download the latest release from the [Releases](https://github.com/allyanxiety/kinkyeditor/releases) page:

- **Setup.exe** — Installer with Start Menu shortcuts
- **Portable.exe** — Standalone executable, no installation required

### Web Version

Run locally with Node.js:

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🚀 Getting Started

### 1. Create a New Mod

- Click **Create New Mod** on the home page
- Choose a template:
  - **Blank Mod** — Empty project
  - **Restraint Mod** — Pre-configured for bondage equipment
  - **Settings Panel** — Player preferences and toggles
  - **Text & Translation** — In-game texts and i18n

### 2. Configure Mod Info

Navigate to **Mod Info** tab:
- Set mod name, version, author
- Add description
- Configure display name and load priority

### 3. Add Restraints

Go to **Restraints** tab:
- Click **Add Restraint**
- Configure properties: name, asset, group, power, shrine
- Set lock options, rendering layer, effects
- Auto-creates corresponding model and sprite layer

### 4. Define Models

In the **Models** tab:
- Models are auto-created when adding restraints
- Add custom models manually if needed
- Define sprite layers with pose constraints

### 5. Manage Assets

**Assets** tab shows two views:
- **By Model Layers** — Shows expected sprite paths and missing files
- **All Files** — Full asset list with editable paths

Drag & drop PNG/OGG files into the editor or add them manually.

### 6. Add Text Keys

Navigate to **Text Keys**:
- Define in-game text strings
- Support for multiple languages
- Auto-generates translation CSV files

### 7. Export Your Mod

Go to **Export** tab:
- Click **Export ZIP**
- Includes all files: `mod.json`, scripts, sprites, audio, translations
- Also includes hidden `.kinkyeditor-metadata.json` for re-importing

### 8. Install & Play

**Desktop App:**
- Use the **Launcher** tab to open Mods folder
- Copy the exported ZIP to `Kinky_Dungeon/Mods/`
- Launch game from the Launcher tab

**Manual:**
- Extract the ZIP to `game/Kinky_Dungeon_v5.5.0-win_64/Mods/YourMod.zip`
- Launch the game and enable your mod

## 📁 Mod Structure

KinkyEditor generates mods in the standard Kinky Dungeon format:

```
MyMod.zip
├── mod.json                        # Mod manifest
├── MyMod.ks                        # Main script with AddModel() calls
├── Models/                         # Sprite folders
│   ├── FolderName/
│   │   └── SpriteName.png
├── Audio/                          # Sound effects
│   └── sound.ogg
├── TextureAtlas/                   # Packed texture atlases (optional)
│   ├── texture-0.json
│   └── texture-0.png
├── Translations/                   # Localization files
│   └── MyModEN.csv
└── .kinkyeditor-metadata.json      # Hidden file for re-importing (optional)
```

## 🛠️ Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Run in Browser

```bash
npm install
npm run dev
```

### Run Electron App

```bash
npm install
npm start
```

### Build Desktop App

```bash
npm run pack:win     # Windows
npm run pack         # All platforms
```

Outputs to `release/` folder.

## 📚 Documentation

### Project Structure

```
kinkyeditor/
├── src/
│   ├── components/          # React UI components
│   │   ├── layout/         # AppHeader, Sidebar, TitleBar
│   │   ├── pages/          # Editor pages (Home, Restraints, Models, etc.)
│   │   └── ui/             # Reusable UI components
│   ├── lib/                # Utilities
│   │   ├── ksParser.ts     # .ks file parser
│   │   ├── zipExport.ts    # ZIP packaging
│   │   └── restraintImporter.ts
│   ├── store/              # Zustand state management
│   └── types/              # TypeScript types
├── electron/               # Electron main/preload scripts
├── imgs/                   # Application icons
├── examples/               # Example mods for reference
└── release/                # Built executables
```

### Tech Stack

- **React** — UI framework
- **TypeScript** — Type safety
- **Zustand** — State management
- **Framer Motion** — Animations
- **Tailwind CSS** — Styling
- **Vite** — Build tool
- **Electron** — Desktop wrapper
- **JSZip** — ZIP file handling

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🎮 About Kinky Dungeon

[Kinky Dungeon](https://www.ada18980.com/kinkydungeonwiki/wiki/) is an adult dungeon crawler game. This editor is a community tool and is not officially affiliated with the game.

## 🙏 Acknowledgments

- Example mods in `examples/` folder are from the Kinky Dungeon modding community
- Special thanks to all mod creators whose work helped understand the mod format

---

<div align="center">
Made with ✨ by the modding community
</div>
