# Dashboard Widgets Implementation

## 📦 What Was Added

A complete dashboard widgets system that allows users to browse and install widgets from a store. Widgets appear in the main app grid (draggable, 2×2 size) alongside apps.

### New Files Created

```
src/components/dashboard-widgets/
└── Calendar.vue                    # Calendar widget (monthly view)

src/components/Apps/
├── DashboardWidgetCard.vue         # Widget wrapper (2×2 grid sizing)
├── WidgetStorePanel.vue            # Widget store modal
└── WidgetStoreCard.vue             # Widget card in store
```

### Modified Files

- `src/components/Apps/AppSection.vue` - Added widget rendering and store integration

### NOT Modified (Left Untouched)

- `src/components/SideBar.vue` - Sidebar widgets remain unchanged
- `src/widgets/*.vue` - Existing sidebar widgets (Clock, CPU, etc.)
- `src/components/widgets/Settings.vue` - Sidebar widget settings

---

## 🚀 How to Use

### 1. Testing the Feature

Once your development environment is set up with dependencies installed:

1. Navigate to the CasaOS dashboard
2. Look for the **+ button** in the Apps section header
3. Click it and select **"Browse Widgets"**
4. In the Widget Store modal, click **"Add to Dashboard"** on the Calendar widget
5. The calendar will appear as a 2×2 widget in your app grid
6. You can **drag it** to reposition it alongside your apps
7. **Hover** over the widget to see the remove button (three dots menu)

### 2. Widget Features

**Calendar Widget:**
- Displays current month in a 7×7 grid (day headers + 6 weeks)
- Today's date is highlighted
- Navigate between months using arrow buttons
- Previous/next month overflow dates shown faded
- Responsive design adapts to mobile screens

### 3. Storage

Widgets are stored in the backend using the custom storage API:
- **Key**: `dashboard_widgets`
- **Structure**: Array of widget instances with id, type, name, gridSize, props

Example:
```json
[
  {
    "id": "calendar-1707407123456",
    "type": "calendar",
    "name": "Calendar",
    "gridSize": { "cols": 2, "rows": 2 },
    "props": {}
  }
]
```

---

## 🎨 Technical Details

### Grid Sizing

The calendar widget uses CSS Grid spanning:
```css
grid-column: span 2;  /* 2 columns wide */
grid-row: span 2;     /* 2 rows tall */
```

This makes it occupy the same space as **4 app icons** (2×2).

### Component Architecture

```
AppSection.vue (Main Grid)
├── DashboardWidgetCard (2×2 wrapper)
│   └── Calendar (actual widget content)
├── AppCard (1×1 app icons)
└── AppCard (1×1 app icons)
```

### Draggable Integration

Widgets are integrated into the same `vue-draggable` instance as apps, allowing seamless drag-and-drop reordering.

---

## 🔧 Adding More Widgets

To add a new widget:

### 1. Create Widget Component

Create `src/components/dashboard-widgets/YourWidget.vue`:

```vue
<template>
  <div class="your-widget">
    <!-- Your widget UI -->
  </div>
</template>

<script>
export default {
  name: 'YourDashboardWidget',

  // Widget metadata for store
  widgetMeta: {
    id: 'your-widget',
    name: 'Your Widget',
    icon: 'icon-name-outline',
    description: 'Widget description',
    gridSize: { cols: 2, rows: 2 }
  },

  // Component logic...
}
</script>

<style lang="scss" scoped>
.your-widget {
  height: 100%;
  padding: 1rem;
  color: $white;
}
</style>
```

### 2. Register in DashboardWidgetCard

Add to `src/components/Apps/DashboardWidgetCard.vue`:

```javascript
components: {
  Calendar: () => import('@/components/dashboard-widgets/Calendar.vue'),
  YourWidget: () => import('@/components/dashboard-widgets/YourWidget.vue')
}
```

### 3. Add to Widget Store

Add to `availableWidgets` array in `src/components/Apps/WidgetStorePanel.vue`:

```javascript
availableWidgets: [
  {
    id: 'calendar',
    type: 'calendar',
    name: 'Calendar',
    icon: 'calendar-outline',
    description: 'Monthly calendar view with navigation',
    category: 'Productivity',
    gridSize: { cols: 2, rows: 2 }
  },
  {
    id: 'your-widget',
    type: 'your-widget',  // Must match component name (lowercase)
    name: 'Your Widget',
    icon: 'icon-name-outline',
    description: 'Your widget description',
    category: 'Category Name',
    gridSize: { cols: 2, rows: 2 }  // Can be 1×1, 2×2, 2×1, etc.
  }
]
```

### 4. Different Sizes

You can create widgets of different sizes:
- **1×1**: `{ cols: 1, rows: 1 }` - Same as app icon
- **2×1**: `{ cols: 2, rows: 1 }` - Wide, short
- **2×2**: `{ cols: 2, rows: 2 }` - Square, medium
- **2×3**: `{ cols: 2, rows: 3 }` - Tall

---

## 🌐 Translations

Add these translation keys to your language files:

**English** (`src/lang/en.js` or similar):
```javascript
{
  "Browse Widgets": "Browse Widgets",
  "Widget Store": "Widget Store",
  "Search widgets...": "Search widgets...",
  "No widgets found": "No widgets found",
  "Add to Dashboard": "Add to Dashboard",
  "Installed": "Installed",
  "Widget added to dashboard": "Widget added to dashboard",
  "Failed to add widget": "Failed to add widget",
  "Widget removed": "Widget removed",
  "Remove": "Remove"
}
```

---

## 🐛 Troubleshooting

### Widgets Not Appearing
- Check browser console for errors
- Verify `dashboard_widgets` is being saved: Open DevTools → Network → Look for `/users/current/custom/dashboard_widgets` API calls

### Widget Not Loading
- Ensure component name matches in DashboardWidgetCard.vue
- Component name must be PascalCase (e.g., `Calendar` not `calendar`)

### Drag/Drop Not Working
- Verify `class="handle"` is on the widget wrapper div
- Check if `draggable` prop is set correctly in AppSection

### 2×2 Size Not Working
- Verify CSS Grid is applied to `.app-list`
- Check `grid-column: span 2` and `grid-row: span 2` in browser DevTools

---

## 📚 API Reference

### Custom Storage API

**Get Widgets:**
```javascript
const res = await this.$api.users.getCustomStorage('dashboard_widgets')
const widgets = res.data.data || []
```

**Save Widgets:**
```javascript
await this.$api.users.setCustomStorage('dashboard_widgets', widgetsArray)
```

### Widget Instance Structure

```typescript
interface WidgetInstance {
  id: string              // Unique ID (e.g., "calendar-1707407123456")
  type: string            // Widget type (e.g., "calendar")
  name: string            // Display name
  gridSize: {
    cols: number          // Column span (1-4)
    rows: number          // Row span (1-N)
  }
  props?: object          // Optional widget-specific props
}
```

---

## ✅ Summary

- ✅ Calendar widget created and functional
- ✅ Widget store modal for browsing/installing widgets
- ✅ 2×2 grid sizing (4 icon spaces)
- ✅ Draggable alongside apps
- ✅ Persistent storage via backend API
- ✅ Sidebar widgets left untouched
- ✅ Extensible for future widgets

**Status**: Implementation complete and ready for testing!

---

Generated by Claude Code
