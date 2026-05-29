import { createSlice } from "@reduxjs/toolkit";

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

const themeSlice = createSlice({
  name: "theme",
  initialState: {
    mode: localStorage.getItem("theme-mode") || "dark",
  },
  reducers: {
    toggleTheme: (state) => {
      const newMode = state.mode === "dark" ? "light" : "dark";
      state.mode = newMode;
      applyTheme(newMode);
    },
    setTheme: (state, action) => {
      state.mode = action.payload;
      applyTheme(action.payload);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
