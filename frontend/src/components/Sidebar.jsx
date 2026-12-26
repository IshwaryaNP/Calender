import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  CalendarClock,
  List,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../utils/categories';

export function Sidebar({
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory,
  onAddEvent,
}) {
  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="brand" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark">
            <CalendarDays size={18} />
          </div>
          <span className="brand-name">Chrono</span>
        </div>
        <button
          type="button"
          className="icon-btn mobile-only-btn"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-full sidebar-add-btn"
        onClick={() => {
          onAddEvent();
          onClose();
        }}
      >
        <Plus size={16} />
        Add Event
      </button>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Views</div>
        <nav className="nav-list">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <CalendarDays size={16} />
            Calendar
          </NavLink>
          <NavLink
            to="/today"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Sparkles size={16} />
            Today
          </NavLink>
          <NavLink
            to="/upcoming"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <CalendarClock size={16} />
            Upcoming
          </NavLink>
          <NavLink
            to="/all"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <List size={16} />
            All Events
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Categories</div>
        <div className="category-list">
          <button
            type="button"
            className={`category-item ${!selectedCategory ? 'active' : ''}`}
            onClick={() => {
              onSelectCategory(null);
              onClose();
            }}
          >
            <span
              className="category-dot"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`category-item ${
                selectedCategory === cat.name ? 'active' : ''
              }`}
              onClick={() => {
                onSelectCategory(
                  selectedCategory === cat.name ? null : cat.name
                );
                onClose();
              }}
            >
              <span
                className="category-dot"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
