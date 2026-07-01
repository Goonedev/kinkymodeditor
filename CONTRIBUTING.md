# Contributing to KinkyEditor

Thank you for your interest in contributing to KinkyEditor! This document provides guidelines and information for contributors.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/kinkyeditor.git
   cd kinkyeditor
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Run the development server**:
   ```bash
   npm run dev        # Web version
   npm start          # Electron version
   ```

## Development Workflow

### Branch Naming

- `feature/` — New features (e.g., `feature/atlas-packer`)
- `fix/` — Bug fixes (e.g., `fix/import-crash`)
- `docs/` — Documentation updates
- `refactor/` — Code refactoring

### Commit Messages

Follow conventional commits:

- `feat: add texture atlas packer`
- `fix: resolve ZIP import crash on Windows`
- `docs: update installation instructions`
- `refactor: improve asset management logic`

### Code Style

- **TypeScript** for all new code
- **Functional components** with hooks (React)
- **Tailwind CSS** for styling (avoid inline styles when possible)
- **ESLint** rules are enforced — run `npm run lint` before committing

### Project Structure

```
src/
├── components/
│   ├── layout/      # AppHeader, Sidebar, TitleBar
│   ├── pages/       # Main editor pages
│   └── ui/          # Reusable components (buttons, inputs, cards)
├── lib/             # Utilities (parsers, exporters, platform detection)
├── store/           # Zustand state management
└── types/           # TypeScript type definitions
```

## Pull Request Process

1. **Create a feature branch** from `main`
2. **Make your changes** with clear, descriptive commits
3. **Test thoroughly**:
   - Test in both browser and Electron versions
   - Try importing/exporting mods
   - Check UI responsiveness
4. **Update documentation** if needed (README, comments)
5. **Submit a pull request** with:
   - Clear title describing the change
   - Description of what was changed and why
   - Screenshots/GIFs for UI changes
   - Reference to related issues

## Reporting Issues

When reporting bugs, please include:

- **KinkyEditor version** (found in package.json)
- **Operating system** and version
- **Steps to reproduce** the issue
- **Expected vs actual behavior**
- **Screenshots** if applicable
- **Console errors** (open DevTools with Ctrl+Shift+I)

## Feature Requests

We welcome feature suggestions! Please:

- Check existing issues first to avoid duplicates
- Describe the feature and use case clearly
- Explain why it would benefit other users
- Include mockups or examples if possible

## Code of Conduct

- Be respectful and constructive
- Welcome newcomers and help them learn
- Focus on the code, not the person
- Keep discussions on-topic

## Questions?

If you have questions about contributing:

- Open a [GitHub Discussion](https://github.com/yourusername/kinkyeditor/discussions)
- Check existing [Issues](https://github.com/yourusername/kinkyeditor/issues)

Thank you for contributing! 🎉
