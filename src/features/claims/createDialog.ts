import { create } from 'zustand'

interface CreateClaimDialogState {
  isOpen: boolean
  open: () => void
  close: () => void
}

export const useCreateClaimDialog = create<CreateClaimDialogState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}))
