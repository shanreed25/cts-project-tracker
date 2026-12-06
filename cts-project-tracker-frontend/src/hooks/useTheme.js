import { useEffect, useState } from "react";

const LOCAL_STORAGE_KEY = "theme";
const THEMES = ["dark", "light"];

function getSavedTheme() {
    //read the saved theme
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  /*
    if the saved theme is in the THEMES array
    currentTheme = saved otherwise currentTheme = "dark"
*/
  const currentTheme = THEMES.includes(saved) ? saved : "dark";

  return currentTheme;
}

export default function useTheme() {
  /*
     localStorage is read once so
    the first render already has the saved theme
  */ 
  const [theme, setTheme] = useState(getSavedTheme);

  useEffect(() => {
    /*
        theme is set after the first render 
        and whenever theme changes
    */
    document.documentElement.setAttribute("data-theme", theme);//puts the data-theme attribute on <html>
    localStorage.setItem(LOCAL_STORAGE_KEY, theme);//saves the theme
  }, [theme]);


  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  return { theme, toggleTheme };
}