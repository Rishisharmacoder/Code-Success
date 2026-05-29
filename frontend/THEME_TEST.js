// Test file - Open DevTools Console and paste these commands to test

// ✅ Test 1: Check if theme is saved
console.log("📌 Saved Theme:", localStorage.getItem("theme-mode"));

// ✅ Test 2: Check if HTML has theme class
console.log("📌 HTML Class:", document.documentElement.className);

// ✅ Test 3: Check if CSS variables exist
const primaryColor = getComputedStyle(
  document.documentElement,
).getPropertyValue("--color-primary");
console.log("📌 Primary Color:", primaryColor.trim());

// ✅ Test 4: Manually test theme toggle
function testThemeToggle() {
  const html = document.documentElement;
  const isDark = html.classList.contains("dark-theme");

  if (isDark) {
    html.classList.remove("dark-theme");
    html.classList.add("light-theme");
    localStorage.setItem("theme-mode", "light");
    console.log("✅ Switched to LIGHT mode");
  } else {
    html.classList.remove("light-theme");
    html.classList.add("dark-theme");
    localStorage.setItem("theme-mode", "dark");
    console.log("✅ Switched to DARK mode");
  }
}

// ✅ Test 5: Check if ThemeToggle component is rendered
const themeButton = document.querySelector('button[title*="Mode"]');
if (themeButton) {
  console.log("✅ ThemeToggle button found!");
  themeButton.click(); // Simulate click
} else {
  console.log("❌ ThemeToggle button NOT found");
}

// ✅ Test 6: Check Redux store
if (window.__REDUX_DEVTOOLS_EXTENSION__) {
  console.log("✅ Redux DevTools available");
} else {
  console.log("ℹ️ Redux DevTools not installed (optional)");
}

// Run all tests
console.log("\n🚀 Running all tests...\n");
testThemeToggle();
