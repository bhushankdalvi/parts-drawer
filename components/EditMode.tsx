"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Edit mode is shared between the nav (the pencil) and the library (the
// remove buttons), so it lives in one context instead of the URL.

type EditMode = { edit: boolean; toggle: () => void };

const EditModeContext = createContext<EditMode>({ edit: false, toggle: () => {} });

export function EditModeProvider({ children }: { children: ReactNode }) {
  const [edit, setEdit] = useState(false);
  return (
    <EditModeContext.Provider value={{ edit, toggle: () => setEdit((on) => !on) }}>
      {children}
    </EditModeContext.Provider>
  );
}

export function useEditMode() {
  return useContext(EditModeContext);
}
