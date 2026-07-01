# Changelog

All notable changes to KinkyEditor will be documented in this file.

## [0.5.4] - 2026-07-02

### Added
- ✨ Visual mod editor with glassmorphism UI
- 📦 Import existing mods from ZIP files (supports both KinkyEditor exports and native .ks mods)
- 🎨 Layer-based asset management showing model-to-sprite mappings
- 🔍 Missing asset detection with visual indicators
- 🚀 Desktop launcher (Electron) with Mods folder access
- 🎯 Auto-create models and sprites when adding restraints
- 📝 KS file parser supporting `AddModel()` and `addTextKey()` extraction
- 🏗️ Project templates: Blank, Restraint, Settings Panel, Text & Translation
- 💾 Hidden metadata file in exports for full project re-import
- 🌐 Multi-language support for text keys

### Features by Tab
- **Overview** — Project dashboard with quick stats
- **Mod Info** — Manifest editor (name, version, author, description)
- **Restraints** — Visual restraint editor with all properties
- **Models** — Sprite layer definitions with pose constraints
- **Text Keys** — In-game text strings and translations
- **Settings** — Mod-specific player preferences
- **Assets** — Dual-view file manager (by layers / all files)
- **Preview** — Generated code preview (mod.json + .ks script)
- **Export** — ZIP packaging with metadata
- **Launcher** — Game launcher and Mods folder access (Electron only)

### Technical
- React + TypeScript + Zustand state management
- Framer Motion animations
- Tailwind CSS with custom glassmorphism theme
- Electron desktop wrapper with launcher integration
- JSZip for mod packaging
- Vite build system

### Known Issues
- Atlas packer UI exists but needs implementation
- Some advanced model properties may need manual editing
- Electron app is unsigned (Windows will show SmartScreen warning)

---

## Future Roadmap

- [ ] Texture atlas packer implementation
- [ ] Visual sprite editor / preview
- [ ] Mod dependency management
- [ ] Bulk import/export for text keys
- [ ] Built-in mod testing tools
- [ ] Asset library browser
- [ ] Collaborative mod editing
- [ ] Cloud sync for projects

---

[0.5.4]: https://github.com/yourusername/kinkyeditor/releases/tag/v0.5.4
