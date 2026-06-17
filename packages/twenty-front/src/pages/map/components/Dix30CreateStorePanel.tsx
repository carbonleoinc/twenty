import { styled } from '@linaria/react';
import { type FormEvent, useState } from 'react';

import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import {
  DIX30_CATEGORIES,
  type Dix30CategoryId,
} from '~/pages/map/dix30Data';

type Props = {
  coord: [number, number]; // [lng, lat]
  onClose: () => void;
  onCreated: () => void;
};

const ALL_CATS = Object.values(DIX30_CATEGORIES);

export const Dix30CreateStorePanel = ({ coord, onClose, onCreated }: Props) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Dix30CategoryId>('mode');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { createOneRecord } = useCreateOneRecord({
    objectNameSingular: 'company',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await createOneRecord({
        name: name.trim(),
        latitude: coord[1],
        longitude: coord[0],
        mapCategory: category.toUpperCase(),
        mapDescription: description.trim() || null,
      });
      onCreated();
    } catch {
      setError('Erreur lors de la création. Veuillez réessayer.');
      setIsSubmitting(false);
    }
  };

  const [lng, lat] = coord;

  return (
    <StyledOverlay onClick={onClose}>
      <StyledPanel onClick={(e) => e.stopPropagation()}>
        <StyledHeader>
          <div>
            <StyledTitle>Nouvelle boutique</StyledTitle>
            <StyledSubtitle>
              {lat.toFixed(5)}°N · {lng.toFixed(5)}°E
            </StyledSubtitle>
          </div>
          <StyledCloseBtn type="button" onClick={onClose} aria-label="Fermer">
            ✕
          </StyledCloseBtn>
        </StyledHeader>

        <StyledForm onSubmit={handleSubmit}>
          <StyledFieldGroup>
            <StyledLabel htmlFor="dix30-name">Nom *</StyledLabel>
            <StyledInput
              id="dix30-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex. Boutique Simons"
              autoFocus
              required
            />
          </StyledFieldGroup>

          <StyledFieldGroup>
            <StyledLabel htmlFor="dix30-cat">Catégorie</StyledLabel>
            <StyledSelect
              id="dix30-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as Dix30CategoryId)}
            >
              {ALL_CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.glyph} {c.label}
                </option>
              ))}
            </StyledSelect>
          </StyledFieldGroup>

          <StyledFieldGroup>
            <StyledLabel htmlFor="dix30-desc">Description</StyledLabel>
            <StyledTextarea
              id="dix30-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Courte description visible sur la carte…"
              rows={3}
            />
          </StyledFieldGroup>

          <StyledCoordRow>
            <StyledCoordChip>
              <span>LAT</span>
              {lat.toFixed(5)}
            </StyledCoordChip>
            <StyledCoordChip>
              <span>LNG</span>
              {lng.toFixed(5)}
            </StyledCoordChip>
          </StyledCoordRow>

          {error && <StyledError>{error}</StyledError>}

          <StyledActions>
            <StyledCancelBtn type="button" onClick={onClose}>
              Annuler
            </StyledCancelBtn>
            <StyledSubmitBtn
              type="submit"
              disabled={!name.trim() || isSubmitting}
            >
              {isSubmitting ? 'Création…' : 'Créer la boutique'}
            </StyledSubmitBtn>
          </StyledActions>
        </StyledForm>
      </StyledPanel>
    </StyledOverlay>
  );
};

// ----------------------------------------------------------------- styles
const StyledOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  pointer-events: none;
`;

const StyledPanel = styled.div`
  pointer-events: all;
  width: 320px;
  margin: 12px 12px 0 0;
  background: #fff;
  border-radius: 16px;
  box-shadow:
    0 0 0 1px rgba(41, 38, 41, 0.08),
    0 8px 32px rgba(41, 38, 41, 0.18);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const StyledHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px 18px 0;
  border-bottom: 1px solid rgba(41, 38, 41, 0.08);
  padding-bottom: 14px;
  background: #292629;
`;

const StyledTitle = styled.div`
  font-size: 16px;
  font-weight: 900;
  color: #f5f5f5;
  line-height: 1.2;
`;

const StyledSubtitle = styled.div`
  font-size: 11px;
  color: #c7c7b2;
  margin-top: 3px;
  letter-spacing: 0.06em;
  font-family: ui-monospace, monospace;
`;

const StyledCloseBtn = styled.button`
  background: rgba(245, 245, 245, 0.12);
  border: none;
  color: #c7c7b2;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 6px 8px;
  border-radius: 8px;
  margin-top: -2px;
  &:hover {
    background: rgba(245, 245, 245, 0.2);
    color: #f5f5f5;
  }
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
`;

const StyledFieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const StyledLabel = styled.label`
  font-size: 12px;
  font-weight: 600;
  color: #6b6b68;
  letter-spacing: 0.04em;
`;

const StyledInput = styled.input`
  padding: 10px 12px;
  border: 1px solid rgba(41, 38, 41, 0.15);
  border-radius: 10px;
  font: inherit;
  font-size: 14px;
  color: #292629;
  outline: none;
  &:focus {
    border-color: #292629;
    box-shadow: 0 0 0 3px rgba(254, 234, 15, 0.35);
  }
`;

const StyledSelect = styled.select`
  padding: 10px 12px;
  border: 1px solid rgba(41, 38, 41, 0.15);
  border-radius: 10px;
  font: inherit;
  font-size: 14px;
  color: #292629;
  background: #fff;
  outline: none;
  cursor: pointer;
  &:focus {
    border-color: #292629;
    box-shadow: 0 0 0 3px rgba(254, 234, 15, 0.35);
  }
`;

const StyledTextarea = styled.textarea`
  padding: 10px 12px;
  border: 1px solid rgba(41, 38, 41, 0.15);
  border-radius: 10px;
  font: inherit;
  font-size: 14px;
  color: #292629;
  resize: vertical;
  outline: none;
  &:focus {
    border-color: #292629;
    box-shadow: 0 0 0 3px rgba(254, 234, 15, 0.35);
  }
`;

const StyledCoordRow = styled.div`
  display: flex;
  gap: 8px;
`;

const StyledCoordChip = styled.div`
  flex: 1;
  padding: 7px 10px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 12px;
  font-family: ui-monospace, monospace;
  color: #4a4a47;
  span {
    display: block;
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8a8a85;
    margin-bottom: 2px;
    font-family: inherit;
  }
`;

const StyledError = styled.div`
  font-size: 13px;
  color: #dc2626;
  background: #fef2f2;
  border-radius: 8px;
  padding: 8px 12px;
`;

const StyledActions = styled.div`
  display: flex;
  gap: 8px;
`;

const StyledCancelBtn = styled.button`
  flex: 0 0 auto;
  padding: 10px 16px;
  border: 1px solid rgba(41, 38, 41, 0.15);
  border-radius: 10px;
  background: transparent;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: #292629;
  cursor: pointer;
  &:hover {
    background: #f5f5f5;
  }
`;

const StyledSubmitBtn = styled.button`
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 10px;
  background: #292629;
  color: #f5f5f5;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.12s;
  &:hover:not(:disabled) {
    background: #3d393d;
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
