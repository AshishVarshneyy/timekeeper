# TimeKeeper

A professional macOS and Windows desktop application for task tracking and project management built with Electron and React.

## 📦 Distribution & Installation

### For End Users

#### **macOS Users:**
1. Download `TimeKeeper-1.0.0.dmg` or `TimeKeeper-1.0.0-mac.zip`
2. Double-click the DMG file
3. Drag TimeKeeper to Applications folder
4. Launch from Applications or Spotlight

#### **Windows Users:**
1. Download `TimeKeeper-Setup-1.0.0.exe` (installer) or `TimeKeeper-1.0.0-win.exe` (portable)
2. Run the installer or portable executable
3. Follow installation prompts
4. Launch from Start Menu or Desktop shortcut

### For Developers

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

```bash
npm install
```

## Development

Run the app in development mode:

```bash
npm start
```

This will:
- Start the Vite development server on port 5173
- Launch the Electron app
- Enable hot reload for React components
- Open DevTools for debugging

## Building for Distribution

### Build for macOS

```bash
# Build the React app
npm run build

# Package for macOS (creates DMG and ZIP)
npm run package
```

Output files in `release/` folder:
- `TimeKeeper-1.0.0.dmg` - Installer image
- `TimeKeeper-1.0.0-mac.zip` - Portable archive

### Build for Windows (on Mac/Linux)

You'll need wine installed:

```bash
# Install wine (macOS)
brew install wine

# Build for Windows
npm run package
```

Output files in `release/` folder:
- `TimeKeeper-Setup-1.0.0.exe` - Windows installer (NSIS)
- `TimeKeeper-1.0.0-win.exe` - Portable executable

### Cross-Platform Build

```bash
# Build for both platforms
npm run build
npx electron-builder --mac --win
```

## Distribution Checklist

Before distributing:

1. **Update version** in `package.json`
2. **Build the app**: `npm run build && npm run package`
3. **Test the built app** on target platform
4. **Sign the app** (optional, for macOS/Windows)
5. **Upload to hosting** (GitHub Releases, website, etc.)
6. **Provide installation instructions** to users

## App Signing (Optional but Recommended)

### macOS Code Signing

```bash
# Requires Apple Developer account
export CSC_LINK=/path/to/certificate.p12
export CSC_KEY_PASSWORD=your-password
npm run package
```

### Windows Code Signing

```bash
# Requires code signing certificate
npm run package
```

## Features

- 📅 **Calendar View**: Interactive calendar with month/today modes
- 📋 **Task Management**: Create, edit, delete tasks with validation
- 🎯 **Pending Tasks**: Pick tasks for today with tracking
- 📊 **Standup Reports**: Date range task collection (AI ready)
- 📁 **Projects**: Full project management with detail views
- 🔍 **Search**: Find tasks across the app
- ✅ **Completion Tracking**: Mark tasks complete with checkboxes
- 📝 **Rich Notes**: Markdown editor with formatting toolbar
- 🔗 **Links & Documents**: Multiple links per task (opens in browser)
- 💾 **Local Storage**: SQLite database
- 🎨 **Dark Theme**: Professional macOS design

## Project Structure

```
timekeeper/
├── electron/           # Electron main process
│   ├── main.js        # Main process with database
│   └── preload.js     # IPC bridge
├── src/               # React application
│   ├── components/    # React components
│   │   ├── CalendarView.jsx
│   │   ├── TasksListView.jsx
│   │   ├── PendingTasksView.jsx
│   │   ├── StandupView.jsx
│   │   ├── ProjectsView.jsx
│   │   ├── ProjectDetailView.jsx
│   │   ├── TaskForm.jsx
│   │   ├── ProjectForm.jsx
│   │   ├── NotesEditor.jsx
│   │   └── Sidebar.jsx
│   ├── App.jsx
│   └── main.jsx
├── release/           # Built distributables (after build)
├── package.json
└── vite.config.js
```

## Database

Local SQLite database stored at:
- **macOS**: `~/Library/Application Support/timekeeper/timekeeper.db`
- **Windows**: `%APPDATA%/timekeeper/timekeeper.db`

### Schema

**projects** table:
- id, title (unique), description, created_at

**tasks** table:
- id, title (unique), project_id, description
- links, document_links, working_notes
- completed, picked_count, last_picked_date
- created_at

## Technologies

- **Electron** v28 - Desktop framework
- **React** v18 - UI library
- **Vite** v5 - Build tool
- **sql.js** - SQLite (pure JavaScript)
- **react-calendar** - Calendar component
- **react-markdown** - Markdown rendering
- **lucide-react** - Icons

## Troubleshooting

### App won't start after building
- Make sure all dependencies are installed
- Check console for errors
- Verify database migrations ran successfully

### Context menu not showing
- Restart the app completely
- Check Electron version compatibility

### Tasks not filtering correctly
- Clear the database and restart
- Check timezone settings

## License

MIT

## Support

For issues or questions, create an issue on the project repository.
