import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ColumnData, CardData } from '../store/BoardState';
import { Card } from './Card';
import styles from './Column.module.css';

interface ColumnProps {
  column: ColumnData;
  cards: CardData[];
  onRename: (columnId: string, newTitle: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
}

export function Column({ column, cards, onRename, onAddCard, onDeleteCard }: ColumnProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDetails, setNewDetails] = useState('');
  
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: { type: 'Column', column }
  });

  const handleRename = (e: React.ChangeEvent<HTMLInputElement>) => {
    onRename(column.id, e.target.value);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onAddCard(column.id, newTitle.trim(), newDetails.trim());
      setNewTitle('');
      setNewDetails('');
      setIsAdding(false);
    }
  };

  return (
    <div className={styles.column}>
      <div className={styles.header}>
        <input
          className={styles.titleInput}
          value={column.title}
          onChange={handleRename}
          aria-label={`Rename ${column.title} column`}
        />
      </div>
      
      <div className={styles.cardList} ref={setNodeRef}>
        <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map(card => (
            <Card key={card.id} card={card} onDelete={onDeleteCard} />
          ))}
        </SortableContext>
      </div>

      {isAdding ? (
        <form className={styles.addForm} onSubmit={handleAddSubmit}>
          <input
            autoFocus
            className={styles.addInput}
            placeholder="Card Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <textarea
            className={styles.addTextarea}
            placeholder="Details (optional)"
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
          />
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={!newTitle.trim()}>
              Add
            </button>
          </div>
        </form>
      ) : (
        <button
          className={styles.addCardBtn}
          onClick={() => setIsAdding(true)}
        >
          <Plus size={16} /> Add a card
        </button>
      )}
    </div>
  );
}
