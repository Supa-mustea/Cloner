# Design Guidelines: AI Website Cloner & Backend Builder

## Design Approach

**Selected Approach:** Design System - VS Code/Modern IDE Patterns
**Justification:** This is a developer productivity tool requiring familiarity, efficiency, and information density. Drawing from VS Code's proven IDE patterns ensures intuitive navigation while maintaining modern aesthetics.

**Core Principles:**
1. **Clarity Over Decoration** - Every pixel serves a functional purpose
2. **Consistent Spatial Logic** - Predictable panel layouts and component placement
3. **Efficient Information Density** - Maximum utility in minimal space
4. **Dark-First Design** - Developer-friendly low-light interface

---

## Typography

**Font Families:**
- **UI Text:** System font stack (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto)
- **Code/Monospace:** 'Monaco', 'Menlo', 'Consolas', monospace
- **File Names:** Monospace at 13px for technical accuracy

**Hierarchy:**
- **Headers (Modal/Panel Titles):** 18px, font-weight 700
- **Primary Actions:** 14px, font-weight 600
- **Body Text:** 14px, font-weight 400
- **Secondary/Meta:** 12px, font-weight 400, reduced opacity
- **Code Editor:** 14px monospace (handled by Monaco)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 3, 4, 6, 8** for consistency
- Tight spacing: `p-2`, `gap-2` (8px) - Within button groups, list items
- Standard spacing: `p-4`, `gap-4` (16px) - Between sections, panel padding
- Generous spacing: `p-6`, `gap-6` (24px) - Modal content, major sections
- Large spacing: `p-8` (32px) - Modal outer padding only

**Application Shell:**
```
┌─────────────────────────────────────────────┐
│  Header Bar (64px height)                   │
├──────────┬────────────────┬─────────────────┤
│  File    │  Code Editor   │  Live Preview   │
│  Explorer│  (Monaco)      │  (iframe)       │
│  (20%)   │  (40%)         │  (40%)          │
│          │                │                 │
│          │                │                 │
└──────────┴────────────────┴─────────────────┘
```

**Responsive Breakpoints:**
- Desktop (default): 3-panel layout
- Tablet (md): Stack preview below, 2-column editor/explorer
- Mobile (sm): Single column, tabbed navigation between panels

---

## Component Library

### Header Bar
- **Height:** 64px fixed
- **Background:** bg-gray-950 with subtle border-b border-gray-800
- **Left Section:** Logo/title (text-xl font-bold)
- **Center Section:** URL input (flex-grow) + Prompt textarea (multiline, auto-expand to 3 lines max)
- **Right Section:** "Clone Website" primary button + "Projects" secondary button + "Export ZIP" icon button

### Input Fields
- **URL Input:** Full-width, h-10, bg-gray-800, border border-gray-700, rounded-md, px-4
- **Prompt Input:** Multiline textarea, min-h-20, max-h-32, same styling as URL input
- **Focus State:** border-blue-500, ring-2 ring-blue-500/20
- **Placeholder:** text-gray-500

### Buttons
**Primary (Clone/Save):**
- bg-blue-600, hover:bg-blue-700, px-6, py-2.5, rounded-md, font-semibold
- Active state: bg-blue-800

**Secondary (Projects/Cancel):**
- bg-gray-700, hover:bg-gray-600, same padding/rounding
- Border: border border-gray-600

**Icon Buttons:**
- w-10 h-10, rounded-md, bg-gray-800, hover:bg-gray-700
- Icon size: 20px (h-5 w-5)

**Backend Framework Selector:**
- Dropdown button: bg-gray-800, border border-gray-700, px-4 py-2, rounded-md
- Dropdown menu: Absolute positioned, bg-gray-900, border border-gray-700, shadow-xl
- Options: Node.js/Express, Python/Flask, Go/Gin (with language icons)

### File Explorer Panel
- **Background:** bg-gray-900
- **Header:** bg-gray-950, h-10, px-3, text-sm font-bold, border-b border-gray-800
- **Tree Items:** px-3 py-1.5, hover:bg-gray-800, selected:bg-blue-600
- **Icons:** 16px (h-4 w-4), folder icon in yellow-400, file icon in gray-400
- **Indentation:** 20px per level (pl-5 for each depth level)
- **Scrollbar:** Custom dark scrollbar, thin (8px width)

### Code Editor Panel
- **Header Bar:** Same as File Explorer, displays current filename with file icon
- **History Button:** Far right of header, shows version count badge if history exists
- **Monaco Integration:** vs-dark theme, minimap disabled, fontSize: 14
- **Language Detection:** Automatic based on file extension with visual indicator

### Preview Panel
- **Header:** "Live Preview" title + Refresh icon button + Fullscreen toggle
- **iframe:** w-full h-full, bg-white (for preview background)
- **Loading State:** Centered spinner with "Rendering preview..." text

### Projects Modal
- **Overlay:** bg-black/60 backdrop-blur-sm, fixed inset-0, z-50
- **Modal:** max-w-4xl, bg-gray-900, rounded-lg, shadow-2xl
- **Header:** flex justify-between, border-b border-gray-800, p-6
- **Content:** Two-column layout - project list (left 60%) + save form (right 40%)
- **Project List Items:** bg-gray-800, rounded-md, p-4, hover:bg-gray-750, flex justify-between
  - Left: Project name (font-semibold) + URL (text-sm text-gray-400)
  - Right: Load button (primary small) + Delete button (icon, text-red-400)
- **Save Form:** Vertical stack, gap-4, project name input + Save button

### History Dropdown
- **Trigger:** "History" button in code editor header, disabled state when no history
- **Panel:** Absolute positioned from button, w-[52rem], max-h-[32rem]
- **Layout:** Two-column split
  - **Left (33%):** Version list, scrollable, bg-gray-900
    - Item: p-2, hover:bg-gray-800, timestamp + "Current" badge if active
    - Revert button: bg-blue-600, text-xs, px-3 py-1
  - **Right (67%):** Code preview (read-only Monaco), placeholder text when none hovered
- **Hover Interaction:** Hovering version shows preview, smooth transition

### Loader Overlay
- **Background:** bg-gray-900/80 backdrop-blur-sm, absolute inset-0, z-40
- **Spinner:** 64px (w-16 h-16), border-4 border-blue-500, border-t-transparent, rounded-full, animate-spin
- **Message:** text-lg, mt-4, below spinner

### Error States
- **Error Message:** bg-red-900/20, border-l-4 border-red-500, p-4, rounded-r-md, text-red-200
- **Placement:** Top of interface, full-width, dismissible with × button

---

## Visual Enhancements

**Panel Separators:**
- Vertical dividers between panels: w-px bg-gray-800, resizable with hover state (hover:bg-gray-600, cursor-col-resize)

**Shadows:**
- Modal: shadow-2xl (0 25px 50px -12px rgba(0, 0, 0, 0.5))
- Dropdown menus: shadow-xl
- No shadows on panels (flat separation)

**Transitions:**
- Buttons: transition-colors duration-150
- Panel backgrounds: transition-colors duration-200
- No transitions on layout changes (performance)

**Icons:**
- Use Heroicons (outline style) via CDN
- Consistent 20px size for toolbar, 16px for inline

---

## Backend Framework Selector Design

**Location:** Header bar, between "Clone Website" and "Generate Backend" buttons
**Component:** Custom dropdown with visual framework indicators
- **Button:** Shows current selection with framework icon + name
- **Menu Items:** Framework name + icon + description subtitle (e.g., "Fast, minimal web framework")
- **Hover:** bg-gray-800 with framework-specific accent color (Node: green-400, Python: blue-400, Go: cyan-400)

---

## Export & Download

**Export Button:** Icon button (download icon) in header, tooltip "Export as ZIP"
**Export Dialog:** Simple modal confirming project name before download
**Success Feedback:** Toast notification (bottom-right, 3s duration) "Project exported successfully"

---

## Key Interaction Patterns

1. **File Selection:** Click file in explorer → immediate editor load with smooth content transition
2. **Code Editing:** Real-time updates, no save button (auto-save to state)
3. **Preview Updates:** Debounced refresh (500ms) after code changes in HTML/CSS/JS files
4. **Panel Resizing:** Drag dividers between panels, min-width constraints (20% min, 60% max)
5. **History Navigation:** Hover to preview, click Revert to restore, closes dropdown automatically
6. **Backend Generation:** Opens framework selector → shows loading overlay with framework-specific message → merges backend files into tree

---

## Accessibility

- All interactive elements have focus states (ring-2 ring-blue-500/50)
- Keyboard navigation: Tab order follows logical flow (header → explorer → editor → preview)
- ARIA labels on icon buttons
- Minimum contrast ratio 4.5:1 for all text
- Skip-to-content links for keyboard users