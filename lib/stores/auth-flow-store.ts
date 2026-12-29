import { create } from "zustand";

interface AuthFlowState {
  /** El correo que pasa de una pantalla a la siguiente, fuera de la URL. */
  email: string;
  setEmail: (email: string) => void;
}

export const useAuthFlowStore = create<AuthFlowState>((set) => ({
  email: "",
  setEmail: (email) => set({ email }),
}));
