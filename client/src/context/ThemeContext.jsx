import { createContext, useContext, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setTheme } from "../redux/themeSlice";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { mode } = useSelector((s) => s.theme);

  useEffect(() => {
    dispatch(setTheme(mode));
  }, [dispatch, mode]);

  return <ThemeContext.Provider value={{ mode }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
