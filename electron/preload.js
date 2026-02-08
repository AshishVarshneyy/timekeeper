const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Projects
  getProjects: () => ipcRenderer.invoke('get-projects'),
  createProject: (projectData) => ipcRenderer.invoke('create-project', projectData),
  updateProject: (projectData) => ipcRenderer.invoke('update-project', projectData),
  getProject: (id) => ipcRenderer.invoke('get-project', id),
  deleteProject: (id) => ipcRenderer.invoke('delete-project', id),
  
  // Tasks
  getTasks: () => ipcRenderer.invoke('get-tasks'),
  getTasksByDate: (date) => ipcRenderer.invoke('get-tasks-by-date', date),
  getTasksByMonth: (year, month) => ipcRenderer.invoke('get-tasks-by-month', year, month),
  createTask: (taskData) => ipcRenderer.invoke('create-task', taskData),
  updateTask: (taskData) => ipcRenderer.invoke('update-task', taskData),
  deleteTask: (id) => ipcRenderer.invoke('delete-task', id),
  toggleTaskCompletion: (taskId, completed) => ipcRenderer.invoke('toggle-task-completion', taskId, completed),
  pickTaskForToday: (taskId) => ipcRenderer.invoke('pick-task-for-today', taskId),
  
  // AI Standup Generation
  generateStandup: (data) => ipcRenderer.invoke('generate-standup', data),
  
  // External links
  openExternalLink: (url) => ipcRenderer.invoke('open-external-link', url),
});
