import { styled } from '@linaria/react';
import { type FormEvent, useState } from 'react';

import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';
import { useUpdateOneRecord } from '@/object-record/hooks/useUpdateOneRecord';
import {
  DIX30_CATEGORIES,
  type Dix30CategoryId,
} from '~/pages/map/dix30Data';

type Dix30Company = {
  id: string;
  name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  mapCategory?: string | null;
  mapDescription?: string | null;
};

type Props = {
  company: Dix30Company;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
};

const ALL_CATS = Object.values(DIX30_CATEGORIES);

const toCatId = (raw?: string | null): Dix30CategoryId => {
  const lower = raw?.toLowerCase() as Dix30CategoryId;
  return lower && lower in DIX30_CATEGORIES ? lower : 'services';
};

export const Dix30EditStorePanel = ({
  company,
  onClose,
  onSaved,
  onDeleted,
}: Props) => {
  const [name, setName] = useState(company.name ?? '');
  const [category, setCategory] = useState<Dix30CategoryId>(
    toCatId(company.mapCategory),
  );
  const [description, setDescription] = useState(
    company.mapDescription ?? '',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { updateOneRecord } = useUpdateOneRecord();
  const { deleteOneRecord } = useDeleteOneRecord({
    objectNameSingular: 'company',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await updateOneRecord({
        objectNameSingular: 'company',
        idToUpdate: company.id,
        updateOneRecordInput: {
          name: name.trim(),
          mapCategory: category.toUpperCase(),
          mapDescription: description.trim() || null,
        },
      });
      onSaved();
    } catch {
      setError('Erreur lors de la sauvegarde. Veuillez réessayer.');
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteOneRecord(company.id);
      onDeleted();
    } catch {
      setError('Erreur lors de la suppression. Veuillez réessayer.');
      setIsDeleting(false);
      setIsConfirmingDelete(false);
    }
  };

  const lat = company.latitude?.toFixed(5) ?? '—';
  const lng = company.longitude?.toFixed(5) ?? '—';
  const cat = DIX30_CATEGORIES[toCatId(company.mapCategory)];

  return (
    <StyledOverlay onClick={onClose}>
      <StyledPanel onClick={(e) => e.stopPropagation()}>
        <StyledHeader style={{ background: cat.color }}>
          <div>
            <StyledCatLabel
              style={{
                color:
                  toCatId(company.mapCategory) === 'entree'
                    ? 'rgba(41,38,41,.55)'
                    : 'rgba(255,255,255,.65)',
              }}
            >
              {cat.glyph} {cat.label}
            </StyledCatLabel>
            <StyledTitle
              style={{
                color:
                  toCatId(company.mapCategory) === 'entree' ? '#292629' : '#fff',
              }}
            >
              Modifier la boutique
            </StyledTitle>
            <StyledSubtitle
              style={{
                color:
                  toCatId(company.mapCategory) === 'entree'
                    ? 'rgba(41,38,41,.45)'
                    : 'rgba(255,255,255,.55)',
              }}
            >
              {lat}°N · {lng}°E
            </StyledSubtitle>
          </div>
          <StyledCloseBtn
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            style={{
              color:
                toCatId(company.mapCategory) === 'entree'
                  ? 'rgba(41,38,41,.6)'
                  : 'rgba(255,255,255,.7)',
            }}
          >
            ✕
          </StyledCloseBtn>
        </StyledHeader>

        <StyledForm onSubmit={handleSubmit}>
          <StyledFieldGroup>
            <StyledLabel htmlFor="dix30-edit-name">Nom *</StyledLabel>
            <StyledInput
              id="dix30-edit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex. Boutique Simons"
              autoFocus
              required
            />
          </StyledFieldGroup>

          <StyledFieldGroup>
            <StyledLabel htmlFor="dix30-edit-cat">Catégorie</StyledLabel>
            <StyledSelect
              id="dix30-edit-cat"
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
            <StyledLabel htmlFor="dix30-edit-desc">Description</StyledLabel>
            <StyledTextarea
              id="dix30-edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Courte description visible sur la carte…"
              rows={3}
            />
          </StyledFieldGroup>

          {error && <StyledError>{error}</StyledError>}

          {isConfirmingDelete ? (
            <StyledDeleteConfirm>
              <StyledDeleteConfirmText>
                Supprimer «{company.name ?? 'cette boutique'}» définitivement ?
                Cette action est irréversible.
              </StyledDeleteConfirmText>
              <StyledDeleteConfirmActions>
                <StyledCancelBtn
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                >
                  Annuler
                </StyledCancelBtn>
                <StyledDeleteConfirmBtn
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Suppression…' : 'Supprimer'}
                </StyledDeleteConfirmBtn>
              </StyledDeleteConfirmActions>
            </StyledDeleteConfirm>
          ) : (
            <StyledActions>
              <StyledDeleteBtn
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
                title="Supprimer cette boutique"
              >
                Supprimer
              </StyledDeleteBtn>
              <StyledCancelBtn type="button" onClick={onClose}>
                Annuler
              </StyledCancelBtn>
              <StyledSubmitBtn
                type="submit"
                disabled={!name.trim() || isSubmitting}
              >
                {isSubmitting ? 'Sauvegarde…' : 'Sauvegarder'}
              </StyledSubmitBtn>
            </StyledActions>
          )}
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
  padding: 16px 16px 14px;
`;

const StyledCatLabel = styled.div`
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
  margin-bottom: 4px;
`;

const StyledTitle = styled.div`
  font-size: 15px;
  font-weight: 900;
  line-height: 1.2;
`;

const StyledSubtitle = styled.div`
  font-size: 10px;
  margin-top: 3px;
  letter-spacing: 0.06em;
  font-family: ui-monospace, monospace;
`;

const StyledCloseBtn = styled.button`
  background: rgba(255, 255, 255, 0.15);
  border: none;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 6px 8px;
  border-radius: 8px;
  margin-top: -2px;
  flex: 0 0 auto;
  &:hover {
    background: rgba(255, 255, 255, 0.28);
  }
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 16px 18px;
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
  align-items: center;
`;

const StyledDeleteBtn = styled.button`
  flex: 0 0 auto;
  padding: 10px 12px;
  border: 1px solid rgba(220, 38, 38, 0.25);
  border-radius: 10px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #dc2626;
  cursor: pointer;
  &:hover {
    background: #fef2f2;
    border-color: #dc2626;
  }
`;

const StyledCancelBtn = styled.button`
  flex: 0 0 auto;
  padding: 10px 14px;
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

const StyledDeleteConfirm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: #fef2f2;
  border-radius: 10px;
  border: 1px solid rgba(220, 38, 38, 0.2);
`;

const StyledDeleteConfirmText = styled.div`
  font-size: 13px;
  color: #991b1b;
  line-height: 1.45;
`;

const StyledDeleteConfirmActions = styled.div`
  display: flex;
  gap: 8px;
`;

const StyledDeleteConfirmBtn = styled.button`
  flex: 1;
  padding: 9px 14px;
  border: none;
  border-radius: 10px;
  background: #dc2626;
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #b91c1c;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
