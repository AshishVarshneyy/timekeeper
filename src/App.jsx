import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CalendarView from './components/CalendarView';
import TasksListView from './components/TasksListView';
import IdeasBacklogsView from './components/IdeasBacklogsView';
import PendingTasksView from './components/PendingTasksView';
import StandupView from './components/StandupView';
import ProjectsView from './components/ProjectsView';
import ProjectDetailView from './components/ProjectDetailView';
import AboutView from './components/AboutView';
import TaskForm from './components/TaskForm';
import ProjectForm from './components/ProjectForm';
import './App.css';

function App() {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'today', 'month'
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeView, setActiveView] = useState('calendar'); // 'calendar', 'tasks', or 'projects'
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    loadProjects();
    loadTasks();
  }, []);

  const loadProjects = async () => {
    try {
      const projectList = await window.electronAPI.getProjects();
      setProjects(projectList);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadTasks = async () => {
    try {
      const taskList = await window.electronAPI.getTasks();
      setTasks(taskList);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      console.log('handleCreateTask called with:', taskData);
      if (taskData.id) {
        // Update existing task
        console.log('Updating task:', taskData);
        await window.electronAPI.updateTask(taskData);
      } else {
        // Create new task
        console.log('Creating new task:', taskData);
        await window.electronAPI.createTask(taskData);
      }
      await loadTasks();
      setShowTaskForm(false);
      setEditingTask(null);
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await window.electronAPI.deleteTask(taskId);
      await loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleCreateProject = async (projectData) => {
    try {
      await window.electronAPI.createProject(projectData);
      await loadProjects();
      setShowProjectForm(false);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleUpdateProject = async () => {
    await loadProjects();
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await window.electronAPI.deleteProject(projectId);
      await loadProjects();
      await loadTasks();
      setSelectedProject(null);
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  return (
    <div className="app">
      <div className="app-titlebar"></div>
      
      <div className="app-container">
        {sidebarVisible && (
          <Sidebar
            projects={projects}
            tasks={tasks}
            onCreateTask={() => setShowTaskForm(true)}
            onCreateProject={() => setShowProjectForm(true)}
            onShowAllTasks={(view) => {
              if (view === 'projects') {
                setActiveView('projects');
              } else if (view === 'ideas') {
                setActiveView('ideas');
              } else if (view === 'pending') {
                setActiveView('pending');
              } else if (view === 'standup') {
                setActiveView('standup');
              } else if (view === 'about') {
                setActiveView('about');
              } else if (view === true) {
                setActiveView('tasks');
              } else {
                setActiveView('calendar');
              }
              setSelectedProject(null);
            }}
            activeView={activeView}
          />
        )}
        
        <main className={`main-content ${!sidebarVisible ? 'full-width' : ''}`}>
          {activeView === 'calendar' ? (
            <CalendarView
              tasks={tasks}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sidebarVisible={sidebarVisible}
              onToggleSidebar={() => setSidebarVisible(!sidebarVisible)}
              projects={projects}
              onTaskUpdate={handleEditTask}
              onTaskDelete={handleDeleteTask}
              onTasksChange={loadTasks}
            />
          ) : activeView === 'tasks' ? (
            <TasksListView
              tasks={tasks}
              projects={projects}
              onTaskUpdate={handleEditTask}
              onTaskDelete={handleDeleteTask}
              onTasksChange={loadTasks}
            />
          ) : activeView === 'ideas' ? (
            <IdeasBacklogsView
              tasks={tasks}
              onTasksChange={loadTasks}
            />
          ) : activeView === 'pending' ? (
            <PendingTasksView
              tasks={tasks}
              onTaskUpdate={handleEditTask}
              onTasksChange={loadTasks}
            />
          ) : activeView === 'standup' ? (
            <StandupView
              tasks={tasks}
            />
          ) : activeView === 'about' ? (
            <AboutView />
          ) : activeView === 'projects' && !selectedProject ? (
            <ProjectsView
              projects={projects}
              tasks={tasks}
              onCreateProject={() => setShowProjectForm(true)}
              onSelectProject={setSelectedProject}
            />
          ) : selectedProject ? (
            <ProjectDetailView
              project={selectedProject}
              tasks={tasks}
              onBack={() => setSelectedProject(null)}
              onTaskUpdate={handleEditTask}
              onTaskDelete={handleDeleteTask}
              onTasksChange={loadTasks}
              onDeleteProject={handleDeleteProject}
              onUpdateProject={handleUpdateProject}
            />
          ) : null}
        </main>
      </div>

      {showTaskForm && (
        <TaskForm
          projects={projects}
          existingTasks={tasks}
          onSubmit={handleCreateTask}
          onClose={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
          editTask={editingTask}
        />
      )}

      {showProjectForm && (
        <ProjectForm
          existingProjects={projects}
          onSubmit={handleCreateProject}
          onClose={() => setShowProjectForm(false)}
        />
      )}
    </div>
  );
}

export default App;
