import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { initialBoardData, BoardData, CardData } from '../store/BoardState';
import { Column } from './Column';
import { Card } from './Card';
import styles from './Board.module.css';

export function Board() {
  const [boardData, setBoardData] = useState<BoardData>(initialBoardData);
  const [activeCard, setActiveCard] = useState<CardData | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleRenameColumn = (columnId: string, newTitle: string) => {
    setBoardData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: { ...prev.columns[columnId], title: newTitle },
      },
    }));
  };

  const handleAddCard = (columnId: string, title: string, details: string) => {
    const newCardId = `card-${Date.now()}`;
    const newCard: CardData = { id: newCardId, title, details };

    setBoardData((prev) => {
      const newColumns = { ...prev.columns };
      newColumns[columnId] = {
        ...newColumns[columnId],
        cardIds: [...newColumns[columnId].cardIds, newCardId],
      };

      return {
        ...prev,
        cards: { ...prev.cards, [newCardId]: newCard },
        columns: newColumns,
      };
    });
  };

  const handleDeleteCard = (cardId: string) => {
    setBoardData((prev) => {
      const newColumns = { ...prev.columns };
      for (const colId in newColumns) {
        newColumns[colId] = {
          ...newColumns[colId],
          cardIds: newColumns[colId].cardIds.filter((id) => id !== cardId),
        };
      }
      
      const newCards = { ...prev.cards };
      delete newCards[cardId];

      return { ...prev, columns: newColumns, cards: newCards };
    });
  };

  const onDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'Card') {
      setActiveCard(active.data.current.card);
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const isActiveCard = active.data.current?.type === 'Card';
    const isOverCard = over.data.current?.type === 'Card';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveCard) return;

    setBoardData((prev) => {
      const activeColumnId = Object.keys(prev.columns).find((colId) =>
        prev.columns[colId].cardIds.includes(activeId)
      );

      let overColumnId: string | undefined;
      if (isOverCard) {
        overColumnId = Object.keys(prev.columns).find((colId) =>
          prev.columns[colId].cardIds.includes(overId)
        );
      } else if (isOverColumn) {
        overColumnId = overId;
      }

      if (!activeColumnId || !overColumnId || activeColumnId === overColumnId) {
        return prev;
      }

      const activeItems = [...prev.columns[activeColumnId].cardIds];
      const overItems = [...prev.columns[overColumnId].cardIds];

      const activeIndex = activeItems.indexOf(activeId);
      let overIndex = 0;
      if (isOverCard) {
        overIndex = overItems.indexOf(overId) + (active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height / 2 ? 1 : 0);
      } else {
        overIndex = overItems.length;
      }

      activeItems.splice(activeIndex, 1);
      overItems.splice(overIndex, 0, activeId);

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [activeColumnId]: { ...prev.columns[activeColumnId], cardIds: activeItems },
          [overColumnId]: { ...prev.columns[overColumnId], cardIds: overItems },
        },
      };
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveCard(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    setBoardData((prev) => {
      const activeColumnId = Object.keys(prev.columns).find((colId) =>
        prev.columns[colId].cardIds.includes(activeId)
      );
      const overColumnId = Object.keys(prev.columns).find((colId) =>
        prev.columns[colId].cardIds.includes(overId)
      );

      if (!activeColumnId || !overColumnId || activeColumnId !== overColumnId) {
        return prev; // Handled by onDragOver
      }

      const items = [...prev.columns[activeColumnId].cardIds];
      const activeIndex = items.indexOf(activeId);
      const overIndex = items.indexOf(overId);

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [activeColumnId]: {
            ...prev.columns[activeColumnId],
            cardIds: arrayMove(items, activeIndex, overIndex),
          },
        },
      };
    });
  };

  return (
    <div className={styles.boardContainer}>
      <header className={styles.header}>
        <h1 className={styles.title}>Kanban Board</h1>
        <p className={styles.subtitle}>Manage your project efficiently.</p>
      </header>

      <div className={styles.board}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
        >
          {boardData.columnOrder.map((colId) => {
            const column = boardData.columns[colId];
            const cards = column.cardIds.map((id) => boardData.cards[id]);
            return (
              <Column
                key={colId}
                column={column}
                cards={cards}
                onRename={handleRenameColumn}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
              />
            );
          })}

          <DragOverlay>
            {activeCard ? (
              <div className={styles.dragOverlay}>
                <Card card={activeCard} onDelete={() => {}} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
