import React from 'react';
import { Plus, Calendar, FolderKanban, ListTodo, Target, Presentation, Info, Lightbulb } from 'lucide-react';
import './Sidebar.css';

function Sidebar({ projects, tasks, onCreateTask, onCreateProject, onShowAllTasks, activeView }) {
  const pendingCount = tasks?.filter(t => !t.completed && !t.is_idea && !t.is_backlog).length || 0;
  const ideasBacklogsCount = tasks?.filter(t => !t.completed && (t.is_idea || t.is_backlog)).length || 0;
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="app-title">TimeKeeper</h1>
      </div>

      <div className="sidebar-section">
        <button className="create-task-btn" onClick={onCreateTask}>
          <Plus size={20} />
          <span>Create Task</span>
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div
            className={`nav-item ${activeView === 'calendar' ? 'active' : ''}`}
            onClick={() => onShowAllTasks(false)}
          >
            <Calendar size={20} />
            <span>Calendar</span>
          </div>
          <div
            className={`nav-item ${activeView === 'tasks' ? 'active' : ''}`}
            onClick={() => onShowAllTasks(true)}
          >
            <ListTodo size={20} />
            <span>All Tasks</span>
          </div>
          <div
            className={`nav-item ${activeView === 'ideas' ? 'active' : ''}`}
            onClick={() => onShowAllTasks('ideas')}
          >
            <Lightbulb size={20} />
            <span>Ideas & Backlogs</span>
            {ideasBacklogsCount > 0 && (
              <span className="nav-count">{ideasBacklogsCount}</span>
            )}
          </div>
          <div
            className={`nav-item ${activeView === 'pending' ? 'active' : ''}`}
            onClick={() => onShowAllTasks('pending')}
          >
            <Target size={20} />
            <span>Pending Tasks</span>
            {pendingCount > 0 && (
              <span className="nav-count">{pendingCount}</span>
            )}
          </div>
          <div
            className={`nav-item ${activeView === 'standup' ? 'active' : ''}`}
            onClick={() => onShowAllTasks('standup')}
          >
            <Presentation size={20} />
            <span>Standup</span>
          </div>
        </div>

        <div className="nav-section">
          <div
            className={`nav-item ${activeView === 'projects' ? 'active' : ''}`}
            onClick={() => onShowAllTasks('projects')}
          >
            <FolderKanban size={20} />
            <span>Projects</span>
            {projects.length > 0 && (
              <span className="nav-count">{projects.length}</span>
            )}
          </div>
        </div>

        <div className="nav-section nav-section-bottom">
          <div
            className={`nav-item ${activeView === 'about' ? 'active' : ''}`}
            onClick={() => onShowAllTasks('about')}
          >
            <Info size={20} />
            <span>About</span>
          </div>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
