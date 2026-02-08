const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');

let mainWindow;
let db;
let dbPath;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 15, y: 15 }
  });

  // Enable full context menu with all macOS features
  mainWindow.webContents.on('context-menu', (event, params) => {
    const { Menu, MenuItem } = require('electron');
    const menu = new Menu();

    if (params.isEditable) {
      // Basic editing
      menu.append(new MenuItem({ label: 'Cut', role: 'cut', accelerator: 'CmdOrCtrl+X' }));
      menu.append(new MenuItem({ label: 'Copy', role: 'copy', accelerator: 'CmdOrCtrl+C' }));
      menu.append(new MenuItem({ label: 'Paste', role: 'paste', accelerator: 'CmdOrCtrl+V' }));
      menu.append(new MenuItem({ type: 'separator' }));
      menu.append(new MenuItem({ label: 'Select All', role: 'selectAll', accelerator: 'CmdOrCtrl+A' }));
      
      // macOS specific features
      if (process.platform === 'darwin') {
        menu.append(new MenuItem({ type: 'separator' }));
        menu.append(new MenuItem({
          label: 'Look Up',
          click: () => {
            mainWindow.webContents.showDefinitionForSelection();
          }
        }));
        menu.append(new MenuItem({
          label: 'Search with Google',
          click: () => {
            const { shell } = require('electron');
            shell.openExternal(`https://www.google.com/search?q=${encodeURIComponent(params.selectionText)}`);
          }
        }));
      }
      
      menu.popup({ window: mainWindow });
    }
  });

  // Load the app
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

async function initDatabase() {
  dbPath = path.join(app.getPath('userData'), 'timekeeper.db');
  const SQL = await initSqlJs();
  
  try {
    // Load existing database or create new one
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }
  } catch (err) {
    console.error('Error loading database:', err);
    db = new SQL.Database();
  }
  
  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      project_id INTEGER,
      description TEXT,
      links TEXT,
      document_links TEXT,
      working_notes TEXT,
      completed INTEGER DEFAULT 0,
      picked_count INTEGER DEFAULT 0,
      last_picked_date DATETIME,
      is_idea INTEGER DEFAULT 0,
      is_backlog INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects (id)
    );
  `);
  
  // Add working_notes column if it doesn't exist (migration)
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN working_notes TEXT;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  // Add completed column if it doesn't exist (migration)
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN completed INTEGER DEFAULT 0;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  // Add picked tracking columns if they don't exist (migration)
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN picked_count INTEGER DEFAULT 0;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN last_picked_date DATETIME;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  // Add idea/backlog columns if they don't exist (migration)
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN is_idea INTEGER DEFAULT 0;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  try {
    db.run(`ALTER TABLE tasks ADD COLUMN is_backlog INTEGER DEFAULT 0;`);
    saveDatabase();
  } catch (err) {
    // Column already exists, ignore error
  }
  
  saveDatabase();
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

app.whenReady().then(async () => {
  await initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  saveDatabase();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  saveDatabase();
});

// IPC Handlers for database operations

// Projects
ipcMain.handle('get-projects', () => {
  try {
    const stmt = db.prepare('SELECT * FROM projects ORDER BY created_at DESC');
    const projects = [];
    while (stmt.step()) {
      projects.push(stmt.getAsObject());
    }
    stmt.free();
    return projects;
  } catch (error) {
    console.error('Error getting projects:', error);
    return [];
  }
});

ipcMain.handle('create-project', (event, { title, description }) => {
  try {
    db.run('INSERT INTO projects (title, description, created_at) VALUES (?, ?, datetime("now"))', [title, description]);
    const result = db.exec('SELECT last_insert_rowid() as id')[0];
    const id = result.values[0][0];
    saveDatabase();
    return { id, title, description };
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
});

ipcMain.handle('update-project', (event, { id, title, description }) => {
  try {
    db.run('UPDATE projects SET title = ?, description = ? WHERE id = ?', [title, description, id]);
    saveDatabase();
    return { id, title, description };
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
});

ipcMain.handle('delete-project', (event, id) => {
  try {
    // Also delete all tasks in this project
    db.run('DELETE FROM tasks WHERE project_id = ?', [id]);
    db.run('DELETE FROM projects WHERE id = ?', [id]);
    saveDatabase();
    return { success: true };
  } catch (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
});

ipcMain.handle('get-project', (event, id) => {
  try {
    const stmt = db.prepare('SELECT * FROM projects WHERE id = ?');
    stmt.bind([id]);
    let project = null;
    if (stmt.step()) {
      project = stmt.getAsObject();
    }
    stmt.free();
    return project;
  } catch (error) {
    console.error('Error getting project:', error);
    return null;
  }
});

// Tasks
ipcMain.handle('get-tasks', () => {
  try {
    const stmt = db.prepare(`
      SELECT tasks.*, projects.title as project_title 
      FROM tasks 
      LEFT JOIN projects ON tasks.project_id = projects.id 
      ORDER BY tasks.created_at DESC
    `);
    const tasks = [];
    while (stmt.step()) {
      tasks.push(stmt.getAsObject());
    }
    stmt.free();
    return tasks;
  } catch (error) {
    console.error('Error getting tasks:', error);
    return [];
  }
});

ipcMain.handle('get-tasks-by-date', (event, date) => {
  try {
    const stmt = db.prepare(`
      SELECT tasks.*, projects.title as project_title 
      FROM tasks 
      LEFT JOIN projects ON tasks.project_id = projects.id 
      WHERE DATE(tasks.created_at) = DATE(?)
      ORDER BY tasks.created_at DESC
    `);
    stmt.bind([date]);
    const tasks = [];
    while (stmt.step()) {
      tasks.push(stmt.getAsObject());
    }
    stmt.free();
    return tasks;
  } catch (error) {
    console.error('Error getting tasks by date:', error);
    return [];
  }
});

ipcMain.handle('create-task', (event, taskData) => {
  try {
    const { title, project_id, description, links, document_links, working_notes, is_idea, is_backlog } = taskData;
    // Use local time (not UTC) to match user's timezone
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const localDateTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    
    db.run(
      'INSERT INTO tasks (title, project_id, description, links, document_links, working_notes, is_idea, is_backlog, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, project_id || null, description, links, document_links, working_notes || '', is_idea ? 1 : 0, is_backlog ? 1 : 0, localDateTime]
    );
    const result = db.exec('SELECT last_insert_rowid() as id')[0];
    const id = result.values[0][0];
    saveDatabase();
    return { id, ...taskData };
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
});

ipcMain.handle('update-task', (event, taskData) => {
  try {
    const { id, title, project_id, description, links, document_links, working_notes, is_idea, is_backlog } = taskData;
    db.run(
      'UPDATE tasks SET title = ?, project_id = ?, description = ?, links = ?, document_links = ?, working_notes = ?, is_idea = ?, is_backlog = ? WHERE id = ?',
      [title, project_id || null, description, links, document_links, working_notes || '', is_idea ? 1 : 0, is_backlog ? 1 : 0, id]
    );
    saveDatabase();
    return { id, ...taskData };
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
});

ipcMain.handle('delete-task', (event, id) => {
  try {
    db.run('DELETE FROM tasks WHERE id = ?', [id]);
    saveDatabase();
    return { success: true };
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
});

ipcMain.handle('get-tasks-by-month', (event, year, month) => {
  try {
    const stmt = db.prepare(`
      SELECT tasks.*, projects.title as project_title
      FROM tasks
      LEFT JOIN projects ON tasks.project_id = projects.id
      WHERE strftime('%Y', tasks.created_at) = ?
      AND strftime('%m', tasks.created_at) = ?
      ORDER BY tasks.created_at DESC
    `);
    stmt.bind([year.toString(), month.toString().padStart(2, '0')]);
    const tasks = [];
    while (stmt.step()) {
      tasks.push(stmt.getAsObject());
    }
    stmt.free();
    return tasks;
  } catch (error) {
    console.error('Error getting tasks by month:', error);
    return [];
  }
});

ipcMain.handle('toggle-task-completion', (event, taskId, completed) => {
  try {
    db.run('UPDATE tasks SET completed = ? WHERE id = ?', [completed ? 1 : 0, taskId]);
    saveDatabase();
    return { success: true };
  } catch (error) {
    console.error('Error toggling task completion:', error);
    throw error;
  }
});

ipcMain.handle('pick-task-for-today', (event, taskId) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if task was already picked today
    const stmt = db.prepare('SELECT last_picked_date FROM tasks WHERE id = ?');
    stmt.bind([taskId]);
    let task = null;
    if (stmt.step()) {
      task = stmt.getAsObject();
    }
    stmt.free();
    
    if (task && task.last_picked_date) {
      const lastPickedDate = new Date(task.last_picked_date).toISOString().split('T')[0];
      if (lastPickedDate === today) {
        return { success: false, message: 'This task is already in today\'s bucket' };
      }
    }
    
    // Update pick count and date
    const now = new Date().toISOString();
    db.run(
      'UPDATE tasks SET picked_count = picked_count + 1, last_picked_date = ? WHERE id = ?',
      [now, taskId]
    );
    saveDatabase();
    return { success: true, message: 'Task added to today\'s bucket' };
  } catch (error) {
    console.error('Error picking task:', error);
    throw error;
  }
});

// Generate standup report with Anthropic AI
ipcMain.handle('generate-standup', async (event, { tasks, apiKey }) => {
  try {
    const Anthropic = require('@anthropic-ai/sdk');
    const anthropic = new Anthropic({ apiKey });
    
    // Prepare task data for AI
    const taskSummaries = tasks.map(task => {
      return `
Task: ${task.title}
Project: ${task.project_title || 'No project'}
Status: ${task.completed ? 'Completed ✅' : 'In Progress 🔄'}
Description: ${task.description || 'No description'}
Working Notes: ${task.working_notes || 'No notes'}
---`;
    }).join('\n');
    
    const systemPrompt = `You are a professional standup report generator. Based on the task data provided, generate a clear, concise, and well-structured standup report. Include:
1. Summary of work completed
2. Current work in progress
3. Key achievements and highlights
4. Any blockers or challenges (if applicable)

Format the report professionally with proper sections and bullet points.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{
        role: 'user',
        content: `Generate a standup report based on these tasks:\n\n${taskSummaries}`
      }]
    });
    
    return {
      success: true,
      report: message.content[0].text
    };
  } catch (error) {
    console.error('Error generating standup:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate standup report'
    };
  }
});

// Open external links
ipcMain.handle('open-external-link', (event, url) => {
  try {
    shell.openExternal(url);
    return { success: true };
  } catch (error) {
    console.error('Error opening link:', error);
    throw error;
  }
});
