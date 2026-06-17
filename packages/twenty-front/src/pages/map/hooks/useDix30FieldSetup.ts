import { useCreateOneFieldMetadataItem } from '@/object-metadata/hooks/useCreateOneFieldMetadataItem';
import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { FieldMetadataType } from '~/generated-metadata/graphql';
import { DIX30_CATEGORIES } from '~/pages/map/dix30Data';

// Twenty SELECT option color palette tokens.
const DIX30_SELECT_COLORS: Record<string, string> = {
  mode: 'gray',
  restauration: 'orange',
  maison: 'yellow',
  electronique: 'green',
  divertissement: 'purple',
  beaute: 'pink',
  epicerie: 'red',
  services: 'blue',
  stationnement: 'gray',
  entree: 'yellow',
};

// Names of the four custom fields we need on the Company object.
export const DIX30_FIELD_NAMES = [
  'latitude',
  'longitude',
  'mapCategory',
  'mapDescription',
] as const;

type Dix30FieldName = (typeof DIX30_FIELD_NAMES)[number];

export const useDix30FieldSetup = () => {
  const [isRunningSetup, setIsRunningSetup] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  const { objectMetadataItem } = useObjectMetadataItem({
    objectNameSingular: 'company',
  });

  const { createOneFieldMetadataItem } = useCreateOneFieldMetadataItem();

  const existingFieldNames = new Set(
    objectMetadataItem.fields.map((f) => f.name),
  );

  const missingFieldNames = DIX30_FIELD_NAMES.filter(
    (name) => !existingFieldNames.has(name),
  );

  const isSetupDone = missingFieldNames.length === 0;

  const runSetup = async () => {
    setIsRunningSetup(true);
    setSetupError(null);

    const objectMetadataId = objectMetadataItem.id;

    const fieldDefs: Record<
      Dix30FieldName,
      Parameters<typeof createOneFieldMetadataItem>[0]
    > = {
      latitude: {
        objectMetadataId,
        name: 'latitude',
        label: 'Latitude',
        type: FieldMetadataType.NUMBER,
        description: 'Latitude GPS (DIX30)',
        icon: 'IconMapPin',
        isNullable: true,
      },
      longitude: {
        objectMetadataId,
        name: 'longitude',
        label: 'Longitude',
        type: FieldMetadataType.NUMBER,
        description: 'Longitude GPS (DIX30)',
        icon: 'IconMapPin',
        isNullable: true,
      },
      mapCategory: {
        objectMetadataId,
        name: 'mapCategory',
        label: 'Catégorie DIX30',
        type: FieldMetadataType.SELECT,
        description: 'Catégorie affichée sur la carte du Quartier DIX30',
        icon: 'IconTag',
        isNullable: true,
        options: Object.values(DIX30_CATEGORIES).map((cat, index) => ({
          id: uuidv4(),
          label: cat.label,
          value: cat.id.toUpperCase(),
          color: DIX30_SELECT_COLORS[cat.id] ?? 'gray',
          position: index,
        })),
      },
      mapDescription: {
        objectMetadataId,
        name: 'mapDescription',
        label: 'Description DIX30',
        type: FieldMetadataType.TEXT,
        description: 'Description courte affichée sur la carte DIX30',
        icon: 'IconAlignLeft',
        isNullable: true,
      },
    };

    for (const name of missingFieldNames) {
      const result = await createOneFieldMetadataItem(fieldDefs[name]);
      if (result.status === 'failed') {
        setSetupError(
          `Impossible de créer le champ "${name}". Vérifiez vos permissions.`,
        );
        setIsRunningSetup(false);
        return;
      }
    }

    setIsRunningSetup(false);
    // The metadata store is updated reactively by useCreateOneFieldMetadataItem
    // via addToDraft + applyChanges — isSetupDone will become true automatically.
  };

  return { isSetupDone, isRunningSetup, setupError, runSetup };
};
