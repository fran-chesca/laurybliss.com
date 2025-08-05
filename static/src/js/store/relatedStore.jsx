import { create } from 'zustand';

const useRelatedStore = create((set) => ({
    related: [],
    setRelated: (items) => set({ related: items }),
    clearRelated: () => set({ related: [] }),
}));

export default useRelatedStore;
