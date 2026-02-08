import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import Calendar from 'react-calendar';
import { ChevronLeft, ChevronRight, Menu, Edit2, Trash2 } from 'lucide-react';
import NotesEditor from './NotesEditor';
import 'react-calendar/dist/Calendar.css';
import './CalendarView.css';

function CalendarView({ tasks, selectedDate, onDateChange, viewMode, onViewModeChange, sidebarVisible, onToggleSidebar, projects, onTaskUpdate, onTaskDelete, onTasksChange }) {
  const [displayedTasks, setDisplayedTasks] = useState([]);
  const [selectedSpecificDate, setSelectedSpecificDate] = useState(null);
  const [editingNotes, setEditingNotes] = useState({});
  const [editingField, setEditingField] = useState({});
  const [fieldContent, setFieldContent] = useState({});

  const isValidUrl = (string) => {
    try {
      // Check if it's a valid URL or domain
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      return urlPattern.test(string);
    } catch (e) {
      return false;
    }
  };

  const handleNotesEdit = (taskId) => {
    setEditingNotes({ ...editingNotes, [taskId]: true });
  };

  const handleNotesSave = async (task, newContent) => {
    try {
      const updatedTask = {
        ...task,
        working_notes: newContent
      };
      await window.electronAPI.updateTask(updatedTask);
      setEditingNotes({ ...editingNotes, [task.id]: false });
      
      // Reload tasks from database to sync across views
      if (onTasksChange) {
        await onTasksChange();
      }
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const handleNotesCancel = (taskId) => {
    setEditingNotes({ ...editingNotes, [taskId]: false });
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      await window.electronAPI.toggleTaskCompletion(taskId, !currentStatus);
      // Reload tasks from database to sync across views
      if (onTasksChange) {
        await onTasksChange();
      }
    } catch (error) {
      console.error('Error toggling completion:', error);
    }
  };

  const handleFieldEdit = (taskId, field, value) => {
    setEditingField({ ...editingField, [`${taskId}-${field}`]: true });
    setFieldContent({ ...fieldContent, [`${taskId}-${field}`]: value });
  };

  const handleFieldSave = async (task, field) => {
    try {
      const key = `${task.id}-${field}`;
      const updatedTask = {
        ...task,
        [field]: fieldContent[key]
      };
      await window.electronAPI.updateTask(updatedTask);
      setEditingField({ ...editingField, [key]: false });
      // Reload tasks from database to sync across views
      if (onTasksChange) {
        await onTasksChange();
      }
    } catch (error) {
      console.error('Error updating field:', error);
    }
  };

  const handleFieldCancel = (taskId, field) => {
    const key = `${taskId}-${field}`;
    setEditingField({ ...editingField, [key]: false });
  };

  const isFieldEditing = (taskId, field) => {
    return editingField[`${taskId}-${field}`];
  };

  const getFieldContent = (taskId, field, defaultValue) => {
    const key = `${taskId}-${field}`;
    return fieldContent[key] !== undefined ? fieldContent[key] : defaultValue;
  };

  useEffect(() => {
    filterTasks();
  }, [tasks, selectedDate, viewMode, selectedSpecificDate]);

  const filterTasks = () => {
    if (viewMode === 'today') {
      const year = new Date().getFullYear();
      const month = String(new Date().getMonth() + 1).padStart(2, '0');
      const day = String(new Date().getDate()).padStart(2, '0');
      const today = `${year}-${month}-${day}`;
      
      const todayTasks = tasks.filter(task => {
        const createdDate = new Date(task.created_at);
        const createdStr = `${createdDate.getFullYear()}-${String(createdDate.getMonth() + 1).padStart(2, '0')}-${String(createdDate.getDate()).padStart(2, '0')}`;
        
        let pickedStr = null;
        if (task.last_picked_date) {
          const pickedDate = new Date(task.last_picked_date);
          pickedStr = `${pickedDate.getFullYear()}-${String(pickedDate.getMonth() + 1).padStart(2, '0')}-${String(pickedDate.getDate()).padStart(2, '0')}`;
        }
        
        return createdStr === today || pickedStr === today;
      });
      setDisplayedTasks(todayTasks);
    } else if (selectedSpecificDate) {
      // Show tasks for specific clicked date (created OR picked on this date)
      const dateTasks = tasks.filter(task => {
        const createdDate = new Date(task.created_at);
        const createdStr = `${createdDate.getFullYear()}-${String(createdDate.getMonth() + 1).padStart(2, '0')}-${String(createdDate.getDate()).padStart(2, '0')}`;
        
        let pickedStr = null;
        if (task.last_picked_date) {
          const pickedDate = new Date(task.last_picked_date);
          pickedStr = `${pickedDate.getFullYear()}-${String(pickedDate.getMonth() + 1).padStart(2, '0')}-${String(pickedDate.getDate()).padStart(2, '0')}`;
        }
        
        return createdStr === selectedSpecificDate || pickedStr === selectedSpecificDate;
      });
      setDisplayedTasks(dateTasks);
    } else {
      // Month view - show all tasks for the selected month
      const year = selectedDate.getFullYear();
      const month = selectedDate.getMonth();
      const monthTasks = tasks.filter(task => {
        const taskDate = new Date(task.created_at);
        return taskDate.getFullYear() === year && taskDate.getMonth() === month;
      });
      setDisplayedTasks(monthTasks);
    }
  };

  const handleDateClick = (date) => {
    // Use local date to avoid timezone offset issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    setSelectedSpecificDate(dateStr);
    onDateChange(date);
  };

  const handleMonthClick = () => {
    setSelectedSpecificDate(null);
    onViewModeChange('month');
  };

  const handleTodayClick = () => {
    setSelectedSpecificDate(null);
    onViewModeChange('today');
    onDateChange(new Date());
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await onTaskDelete(taskId);
    }
  };

  const getTileContent = ({ date, view }) => {
    if (view === 'month') {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayTasks = tasks.filter(task => {
        const createdDate = new Date(task.created_at);
        const createdStr = `${createdDate.getFullYear()}-${String(createdDate.getMonth() + 1).padStart(2, '0')}-${String(createdDate.getDate()).padStart(2, '0')}`;
        
        let pickedStr = null;
        if (task.last_picked_date) {
          const pickedDate = new Date(task.last_picked_date);
          pickedStr = `${pickedDate.getFullYear()}-${String(pickedDate.getMonth() + 1).padStart(2, '0')}-${String(pickedDate.getDate()).padStart(2, '0')}`;
        }
        
        return createdStr === dateStr || pickedStr === dateStr;
      });
      
      if (dayTasks.length > 0) {
        return (
          <div className="task-indicator">
            <span className="task-count">{dayTasks.length}</span>
          </div>
        );
      }
    }
    return null;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getTasksTitle = () => {
    if (viewMode === 'today') {
      return "Today's Tasks";
    } else if (selectedSpecificDate) {
      const date = new Date(selectedSpecificDate + 'T00:00:00');
      return `Tasks for ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
    } else {
      return 'Tasks This Month';
    }
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedSpecificDate(null);
    onDateChange(newDate);
  };

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div className="header-left">
          <button 
            className="sidebar-toggle-btn" 
            onClick={onToggleSidebar}
            title={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
          >
            <Menu size={24} />
          </button>
          <h2 className="calendar-title">
            {viewMode === 'today' ? 'Today' : selectedSpecificDate ? formatDate(new Date(selectedSpecificDate + 'T00:00:00')) : formatDate(selectedDate)}
          </h2>
        </div>
        
        <div className="view-controls">
          <button 
            className={`view-btn ${viewMode === 'today' ? 'active' : ''}`}
            onClick={handleTodayClick}
          >
            Today
          </button>
          <button 
            className={`view-btn ${viewMode === 'month' && !selectedSpecificDate ? 'active' : ''}`}
            onClick={handleMonthClick}
          >
            Month
          </button>
          
          {viewMode === 'month' && (
            <div className="month-nav">
              <button 
                className="nav-btn" 
                onClick={() => navigateMonth(-1)}
                title="Previous month"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                className="nav-btn" 
                onClick={() => navigateMonth(1)}
                title="Next month"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="calendar-content">
        {viewMode === 'month' && (
          <div className="calendar-widget">
            <Calendar
              onChange={handleDateClick}
              value={selectedDate}
              tileContent={getTileContent}
              navigationLabel={({ date }) => 
                date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
              }
            />
          </div>
        )}

        <div className="tasks-section">
          <h3 className="tasks-title">
            {getTasksTitle()}
            <span className="tasks-count">({displayedTasks.length})</span>
          </h3>
          
          <div className="tasks-list">
            {displayedTasks.length === 0 ? (
              <div className="empty-tasks">
                <p>No tasks {viewMode === 'today' ? 'for today' : selectedSpecificDate ? 'for this date' : 'this month'}</p>
              </div>
            ) : (
              displayedTasks.map(task => (
                <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                  <div className="task-completion">
                    <label className="checkbox-container">
                      <input
                        type="checkbox"
                        checked={!!task.completed}
                        onChange={() => handleToggleComplete(task.id, task.completed)}
                      />
                      <span className="checkmark"></span>
                      <span className="checkbox-label">
                        {task.completed ? 'Completed' : 'Mark as complete'}
                      </span>
                    </label>
                  </div>
                  
                  <div className="task-header">
                    <h4 className="task-title">{task.title}</h4>
                    <div className="task-actions">
                      {task.project_title && (
                        <span className="task-project">{task.project_title}</span>
                      )}
                      {!task.completed && (
                        <>
                          <button
                            className="task-action-btn edit-btn"
                            onClick={() => onTaskUpdate(task)}
                            title="Edit task"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="task-action-btn delete-btn"
                            onClick={() => handleDeleteTask(task.id)}
                            title="Delete task"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  
                  <div className="working-notes">
                    <div className="working-notes-header">
                      <span>📝 Working Notes</span>
                      <div className="notes-header-actions">
                        {(editingNotes[task.id] !== true) && (!task.completed) && (
                          <button
                            className="notes-edit-btn"
                            onClick={() => handleNotesEdit(task.id)}
                          >
                            <Edit2 size={14} /> Edit
                          </button>
                        )}
                        {task.completed && (
                          <span className="locked-label">🔒 Locked</span>
                        )}
                      </div>
                    </div>
                    {editingNotes[task.id] ? (
                      <NotesEditor
                        initialNotes={task.working_notes}
                        onSave={(content) => handleNotesSave(task, content)}
                        onCancel={() => handleNotesCancel(task.id)}
                      />
                    ) : (
                      <div className="working-notes-content">
                        {task.working_notes ? (
                          <ReactMarkdown>{task.working_notes}</ReactMarkdown>
                        ) : (
                          <span className="empty-notes">No notes yet. Click Edit to add notes.</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="task-meta">
                    <span className="task-date">
                      {new Date(task.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  
                  {(task.links || task.document_links) && (
                    <div className="task-links">
                      {task.links && (
                        <div className="link-section">
                          <span className="link-section-label">🔗 Links:</span>
                          <div className="link-list">
                            {task.links.split(',').map((link, index) => {
                              const trimmedLink = link.trim();
                              if (!trimmedLink) return null;
                              
                              if (isValidUrl(trimmedLink)) {
                                return (
                                  <span
                                    key={index}
                                    onClick={() => {
                                      const url = trimmedLink.startsWith('http') ? trimmedLink : `https://${trimmedLink}`;
                                      window.electronAPI.openExternalLink(url);
                                    }}
                                    className="link-text"
                                  >
                                    {trimmedLink}
                                  </span>
                                );
                              } else {
                                return (
                                  <span key={index} className="plain-text">
                                    {trimmedLink}
                                  </span>
                                );
                              }
                            })}
                          </div>
                        </div>
                      )}
                      {task.document_links && (
                        <div className="link-section">
                          <span className="link-section-label">📄 Documents:</span>
                          <div className="link-list">
                            {task.document_links.split(',').map((link, index) => {
                              const trimmedLink = link.trim();
                              if (!trimmedLink) return null;
                              
                              if (isValidUrl(trimmedLink)) {
                                return (
                                  <span
                                    key={index}
                                    onClick={() => {
                                      const url = trimmedLink.startsWith('http') ? trimmedLink : `https://${trimmedLink}`;
                                      window.electronAPI.openExternalLink(url);
                                    }}
                                    className="link-text"
                                  >
                                    {trimmedLink}
                                  </span>
                                );
                              } else {
                                return (
                                  <span key={index} className="plain-text">
                                    {trimmedLink}
                                  </span>
                                );
                              }
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalendarView;
