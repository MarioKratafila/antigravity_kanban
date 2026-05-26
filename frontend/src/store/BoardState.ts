export type CardData = {
  id: string;
  title: string;
  details: string;
};

export type ColumnData = {
  id: string;
  title: string;
  cardIds: string[];
};

export type BoardData = {
  columns: Record<string, ColumnData>;
  cards: Record<string, CardData>;
  columnOrder: string[];
};

export const initialBoardData: BoardData = {
  cards: {
    'card-1': { id: 'card-1', title: 'Research Next.js 14', details: 'Review App Router documentation and best practices.' },
    'card-2': { id: 'card-2', title: 'Design System', details: 'Create global CSS variables for colors, typography, and spacing.' },
    'card-3': { id: 'card-3', title: 'Setup CI/CD', details: 'Configure GitHub Actions for automated testing and deployment.' },
    'card-4': { id: 'card-4', title: 'Write Unit Tests', details: 'Use Jest and React Testing Library for component tests.' },
    'card-5': { id: 'card-5', title: 'Client Meeting', details: 'Discuss MVP requirements and timeline.' },
  },
  columns: {
    'col-1': { id: 'col-1', title: 'To Do', cardIds: ['card-3', 'card-4'] },
    'col-2': { id: 'col-2', title: 'In Progress', cardIds: ['card-1', 'card-2'] },
    'col-3': { id: 'col-3', title: 'Review', cardIds: [] },
    'col-4': { id: 'col-4', title: 'Testing', cardIds: [] },
    'col-5': { id: 'col-5', title: 'Done', cardIds: ['card-5'] },
  },
  columnOrder: ['col-1', 'col-2', 'col-3', 'col-4', 'col-5'],
};
