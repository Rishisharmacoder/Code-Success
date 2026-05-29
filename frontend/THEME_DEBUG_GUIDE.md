# Theme Toggle Debugging & Setup Guide

## 🔧 Files to Check/Verify

### 1. **File Structure** ✅

Make sure these files exist:

```
frontend/src/
├── themeSlice.js                    ✅ CREATED
├── components/ui/ThemeToggle.jsx   ✅ CREATED
├── components/store/store.js       ✅ MODIFIED
├── components/layout/Navbar.jsx    ✅ MODIFIED
├── App.jsx                          ✅ MODIFIED
├── index.css                        ✅ MODIFIED
frontend/
├── index.html                       ✅ MODIFIED
```

---

## 🚀 Step-by-Step Setup

### Step 1: Clear Cache

```bash
# Clear browser cache and localStorage
1. Open DevTools (F12)
2. Go to Application > Storage > Local Storage
3. Delete "theme-mode" entry if it exists
4. Go to Network tab and enable "Disable cache"
5. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
```

### Step 2: Verify Node Modules

```bash
cd frontend
npm install
```

### Step 3: Start Dev Server

```bash
npm run dev
```

The app should start at `http://localhost:5173`

---

## ✅ Testing Checklist

### Visual Tests

- [ ] **Navbar appears** - Top right corner has sun/moon icon
- [ ] **Icon visible** - Button shows either ☀️ (light_mode) or 🌙 (dark_mode)
- [ ] **Clickable** - Button responds to click
- [ ] **Color change** - Entire site changes from dark to light theme

### Theme Tests

- [ ] **Dark Mode** (Default)
  - Background: Very dark blue (#0b1326)
  - Text: Light color (#dae2fd)
  - Primary button: Green (#4be277)

- [ ] **Light Mode** (After toggle)
  - Background: Off-white (#fffbfe)
  - Text: Dark gray (#201a1f)
  - Primary button: Dark green (#1b5e20)

- [ ] **Smooth transition** - Colors fade smoothly (not instant)

### Persistence Tests

- [ ] **Refresh page** - Theme stays the same
- [ ] **Close & reopen** - Theme persists
- [ ] **Multiple toggles** - Can toggle multiple times without issues

---

## 🐛 Debugging Steps

### If button doesn't appear:

1. **Check console for errors** (F12 > Console)
2. **Verify import** in Navbar.jsx:
   ```js
   import ThemeToggle from "../ui/ThemeToggle";
   ```
3. **Verify button is in JSX**:
   ```jsx
   <div className="flex items-center gap-2 md:gap-4">
     <ThemeToggle />
     {isAuthenticated ? (...
   ```

### If theme doesn't change:

1. **Check Redux store** (F12 > Console):

   ```js
   // Copy-paste in console:
   localStorage.getItem("theme-mode"); // Should show 'dark' or 'light'
   document.documentElement.className; // Should show 'dark-theme' or 'light-theme'
   ```

2. **Check CSS** in DevTools:
   - Inspect `<html>` element
   - Look for `class="dark-theme"` or `class="light-theme"`
   - Check Styles tab for `:root.light-theme` rules

3. **Verify index.css loaded**:
   - Look for imported `@theme { --color-primary: ... }`

### If icons don't show:

1. **Check Material Symbols font**:
   - Open DevTools > Network tab
   - Search for "Material+Symbols"
   - Should see font loaded from googleapis

2. **Check icon names**:
   - Icon component expects: `light_mode` and `dark_mode`
   - These are valid Material Symbols names

---

## 📝 Key Code Sections

### themeSlice.js - Core Logic

```js
function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === "light") {
    root.classList.remove("dark-theme");
    root.classList.add("light-theme");
  } else {
    root.classList.remove("light-theme");
    root.classList.add("dark-theme");
  }
  localStorage.setItem("theme-mode", mode);
}
```

### ThemeToggle.jsx - UI Button

```jsx
<button onClick={handleToggle}>
  <Icon name={mode === "dark" ? "light_mode" : "dark_mode"} />
</button>
```

### index.html - Initial Theme

```html
<script>
  const savedTheme = localStorage.getItem("theme-mode") || "dark";
  document.documentElement.className =
    savedTheme === "light" ? "light-theme" : "dark-theme";
</script>
```

### index.css - Light Theme Colors

```css
:root.light-theme {
  --color-primary: #1b5e20;
  --color-on-primary: #ffffff;
  --color-background: #fffbfe;
  --color-on-background: #201a1f;
  /* ... more colors ... */
}
```

---

## 🔍 Console Commands to Test

```js
// Check current theme
localStorage.getItem("theme-mode");

// Manually toggle theme
document.documentElement.classList.toggle("light-theme");
document.documentElement.classList.toggle("dark-theme");

// Check HTML class
document.documentElement.className;

// Check CSS variable value
getComputedStyle(document.documentElement).getPropertyValue("--color-primary");
```

---

## 🌟 Expected Behavior

1. **Page Load**: Loads theme from localStorage (default: dark)
2. **Click Button**:
   - Redux dispatches `toggleTheme()` action
   - `applyTheme()` function runs
   - HTML class changes
   - All CSS variables update
   - localStorage updated
3. **Visual Change**: Entire site colors transition smoothly
4. **Persistence**: Theme stays on refresh/reload

---

## 📱 Responsive Behavior

- **Mobile**: Button visible and clickable
- **Tablet**: Button in same position
- **Desktop**: Button styled consistently

---

## 🎯 Expected Files After Setup

```
✅ frontend/src/themeSlice.js (NEW)
✅ frontend/src/components/ui/ThemeToggle.jsx (NEW)
✅ frontend/src/components/store/store.js (MODIFIED)
✅ frontend/src/components/layout/Navbar.jsx (MODIFIED)
✅ frontend/src/App.jsx (MODIFIED)
✅ frontend/src/index.css (MODIFIED)
✅ frontend/index.html (MODIFIED)
```

---

## 🆘 Common Issues & Solutions

| Issue                | Solution                                              |
| -------------------- | ----------------------------------------------------- |
| Button not visible   | Check Navbar.jsx has `<ThemeToggle />` import and JSX |
| Theme doesn't change | Check `index.css` has `:root.light-theme` block       |
| Icons show wrong     | Verify `light_mode` and `dark_mode` icon names        |
| Theme not persistent | Check localStorage is enabled in browser              |
| Colors look wrong    | Clear browser cache (Ctrl+Shift+Delete)               |
| Redux errors         | Verify `store.js` has `themeReducer` added            |

---

## 📞 If Still Not Working

1. **Clear everything**:

   ```bash
   # Delete node_modules and reinstall
   rm -rf node_modules
   npm install
   npm run dev
   ```

2. **Check for syntax errors**:
   - Open DevTools Console (F12)
   - Look for red error messages
   - Share error message for debugging

3. **Verify Redux DevTools** (if installed):
   - Redux tab should show `theme` reducer
   - Actions should show `toggleTheme` dispatch
