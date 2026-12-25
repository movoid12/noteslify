import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import { createNoteSlice, type NoteSlice } from './note-slice';
import { createTopicSlice, type TopicSlice } from './topic-slice';

export const useAppStore = create<TopicSlice & NoteSlice>()(
  devtools(
    (...a) => ({
      ...createTopicSlice(...a),
      ...createNoteSlice(...a),
    }),
    {
      name: 'noteslify-store',
    },
  ),
);

export const useTopicStore = () =>
  useAppStore(
    useShallow((state) => ({
      selectedTopic: state.selectedTopic,
      setSelectedTopic: state.setSelectedTopic,
      clearSelectedTopic: state.clearSelectedTopic,
    })),
  );

export const useNoteStore = () =>
  useAppStore(
    useShallow((state) => ({
      selectedNote: state.selectedNote,
      setSelectedNote: state.setSelectedNote,
      clearSelectedNote: state.clearSelectedNote,
    })),
  );
