import { createContext, useContext } from "react";

export interface UIState {
  openSearch: () => void;
  openMenu: () => void;
}
export const UIContext = createContext<UIState>({ openSearch: () => {}, openMenu: () => {} });
export const useUI = () => useContext(UIContext);
