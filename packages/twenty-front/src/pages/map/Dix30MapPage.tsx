import { styled } from '@linaria/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { PageTitle } from '@/ui/utilities/page-title/components/PageTitle';
import { isDefined } from 'twenty-shared/utils';
import { Dix30CreateStorePanel } from '~/pages/map/components/Dix30CreateStorePanel';
import { Dix30EditStorePanel } from '~/pages/map/components/Dix30EditStorePanel';
import {
  DIX30_CATEGORIES,
  DIX30_PLACES,
  DIX30_VIEW,
  type Dix30CategoryId,
} from '~/pages/map/dix30Data';
import { useDix30FieldSetup } from '~/pages/map/hooks/useDix30FieldSetup';

// ---------------------------------------------------------------- basemap

type BaseId = 'light' | 'satellite';

const RASTER: Record<BaseId, { tiles: string[]; attribution: string }> = {
  light: {
    tiles: [
      'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    ],
    attribution: '© OpenStreetMap · © CARTO',
  },
  satellite: {
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    ],
    attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
  },
};

const styleFor = (base: BaseId): maplibregl.StyleSpecification => ({
  version: 8,
  sources: {
    base: {
      type: 'raster',
      tiles: RASTER[base].tiles,
      tileSize: 256,
      attribution: RASTER[base].attribution,
    },
  },
  layers: [{ id: 'base', type: 'raster', source: 'base' }],
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
});

// ---------------------------------------------------------------- helpers

type Dix30Company = {
  __typename: string;
  id: string;
  name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  mapCategory?: string | null;
  mapDescription?: string | null;
};

const buildMarkerEl = (cat: Dix30CategoryId): HTMLDivElement => {
  const c = DIX30_CATEGORIES[cat];
  const el = document.createElement('div');
  el.style.cssText = `
    width:26px;height:26px;border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);background:${c.color};
    border:2px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.35);
    display:grid;place-items:center;cursor:pointer;
    transition:width .12s,height .12s,box-shadow .12s;
  `;
  const span = document.createElement('span');
  span.textContent = c.glyph;
  span.style.cssText = `
    transform:rotate(45deg);font-size:11px;line-height:1;font-weight:700;
    color:${cat === 'entree' ? '#292629' : '#fff'};
  `;
  el.appendChild(span);
  return el;
};

const popupHtml = (company: Dix30Company): string => {
  const catId = toCatId(company.mapCategory);
  const cat = DIX30_CATEGORIES[catId];
  const lat = company.latitude?.toFixed(5) ?? '—';
  const lng = company.longitude?.toFixed(5) ?? '—';

  return `
    <div style="width:280px;font-family:'Satoshi',Inter,-apple-system,Arial,sans-serif;overflow:hidden">
      <div style="background:${cat.color};padding:14px 16px 12px;display:flex;align-items:center;gap:10px">
        <span style="font-size:22px;line-height:1">${cat.glyph}</span>
        <div>
          <div style="font-size:9px;letter-spacing:.14em;text-transform:uppercase;
                      color:${catId === 'entree' ? 'rgba(41,38,41,.55)' : 'rgba(255,255,255,.65)'};
                      font-weight:700;margin-bottom:2px">
            ${cat.label}
          </div>
          <div style="font-size:17px;font-weight:900;line-height:1.15;
                      color:${catId === 'entree' ? '#292629' : '#fff'}">
            ${company.name ?? 'Sans nom'}
          </div>
        </div>
      </div>

      <div style="padding:12px 16px 14px;display:flex;flex-direction:column;gap:10px">
        ${company.mapDescription ? `
          <div style="font-size:13px;color:#3a3a38;line-height:1.5">
            ${company.mapDescription}
          </div>
        ` : ''}

        <div style="display:flex;gap:6px">
          <div style="flex:1;background:#f5f5f5;border-radius:8px;padding:7px 10px">
            <div style="font-size:8px;letter-spacing:.12em;text-transform:uppercase;
                        color:#8a8a85;font-weight:700;margin-bottom:2px">Latitude</div>
            <div style="font-size:12px;font-family:ui-monospace,monospace;color:#292629;font-weight:600">${lat}°</div>
          </div>
          <div style="flex:1;background:#f5f5f5;border-radius:8px;padding:7px 10px">
            <div style="font-size:8px;letter-spacing:.12em;text-transform:uppercase;
                        color:#8a8a85;font-weight:700;margin-bottom:2px">Longitude</div>
            <div style="font-size:12px;font-family:ui-monospace,monospace;color:#292629;font-weight:600">${lng}°</div>
          </div>
        </div>

        <button data-edit-id="${company.id}"
          style="width:100%;padding:9px 14px;background:#292629;color:#f5f5f5;
                 border:none;border-radius:10px;
                 font-family:'Satoshi',Inter,-apple-system,Arial,sans-serif;
                 font-size:13px;font-weight:700;cursor:pointer;letter-spacing:.02em">
          ✏ Modifier la boutique
        </button>
      </div>
    </div>
  `;
};

const ALL_CATS = Object.keys(DIX30_CATEGORIES) as Dix30CategoryId[];

// The CRM stores mapCategory in UPPER_CASE (server requirement); normalize back.
const toCatId = (raw?: string | null): Dix30CategoryId => {
  const lower = raw?.toLowerCase() as Dix30CategoryId;
  return lower && lower in DIX30_CATEGORIES ? lower : 'services';
};

// ================================================================ Page

export const Dix30MapPage = () => {
  const { isSetupDone, isRunningSetup, setupError, runSetup } =
    useDix30FieldSetup();

  // Live CRM records — skipped until custom fields exist on Company.
  // Explicitly request the 4 custom fields + id/name; limit 500 to cover all DIX30 stores.
  const { records, refetch } = useFindManyRecords<Dix30Company>({
    objectNameSingular: 'company',
    skip: !isSetupDone,
    filter: { latitude: { is: 'NOT_NULL' as const } },
    fetchPolicy: 'no-cache',
    recordGqlFields: {
      id: true,
      name: true,
      latitude: true,
      longitude: true,
      mapCategory: true,
      mapDescription: true,
    },
  });

  const { createOneRecord } = useCreateOneRecord({
    objectNameSingular: 'company',
  });

  // ---- UI state -------------------------------------------------------
  const [base, setBase] = useState<BaseId>('light');
  const [query, setQuery] = useState('');
  const [activeCats, setActiveCats] = useState<Set<Dix30CategoryId>>(
    () => new Set(ALL_CATS),
  );
  const [pendingCoord, setPendingCoord] = useState<
    [number, number] | null
  >(null);
  const [editingCompany, setEditingCompany] = useState<Dix30Company | null>(
    null,
  );
  const [isSeeding, setIsSeeding] = useState(false);

  // ---- Map refs -------------------------------------------------------
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const provisionalRef = useRef<maplibregl.Marker | null>(null);
  // Keeps a live snapshot of companiesWithCoords for use inside map event listeners.
  const companiesRef = useRef<Dix30Company[]>([]);

  // ---- Derived data ---------------------------------------------------
  const companiesWithCoords = useMemo(
    () =>
      records.filter(
        (r): r is Dix30Company & { latitude: number; longitude: number } =>
          isDefined(r.latitude) && isDefined(r.longitude),
      ),
    [records],
  );

  const visibleCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companiesWithCoords
      .filter((c) => {
        const cat = toCatId(c.mapCategory);
        if (!activeCats.has(cat)) return false;
        if (!q) return true;
        return (
          (c.name ?? '').toLowerCase().includes(q) ||
          (c.mapDescription ?? '').toLowerCase().includes(q) ||
          DIX30_CATEGORIES[cat].label.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'fr'));
  }, [companiesWithCoords, query, activeCats]);

  // Keep companiesRef in sync so map event listeners always see current data.
  companiesRef.current = companiesWithCoords;

  // ---- Map initialisation (runs once setup is done) ------------------
  useEffect(() => {
    if (!isSetupDone || mapRef.current || !containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleFor(base),
      center: DIX30_VIEW.center,
      zoom: DIX30_VIEW.zoom,
      minZoom: 3,
      maxZoom: DIX30_VIEW.maxZoom,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right',
    );
    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      'top-right',
    );
    map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 120, unit: 'metric' }),
      'bottom-left',
    );
    map.addControl(new maplibregl.FullscreenControl(), 'top-right');
    map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
      }),
      'top-right',
    );

    const popup = new maplibregl.Popup({
      offset: 22,
      closeButton: true,
      maxWidth: '320px',
    });
    popupRef.current = popup;

    // Click on map canvas → open creation panel (closes edit panel if open).
    map.on('click', (e) => {
      setEditingCompany(null);
      setPendingCoord([e.lngLat.lng, e.lngLat.lat]);
    });

    // Delegated listener: edit button inside MapLibre popups.
    const container = containerRef.current;
    const handlePopupAction = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest(
        '[data-edit-id]',
      ) as HTMLElement | null;
      if (!el?.dataset.editId) return;
      const company = companiesRef.current.find(
        (c) => c.id === el.dataset.editId,
      );
      if (!company) return;
      popupRef.current?.remove();
      setPendingCoord(null);
      setEditingCompany(company);
    };
    container?.addEventListener('click', handlePopupAction);

    mapRef.current = map;

    return () => {
      container?.removeEventListener('click', handlePopupAction);
      map.remove();
      mapRef.current = null;
      popupRef.current = null;
      markersRef.current.clear();
      provisionalRef.current = null;
    };
  }, [isSetupDone]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Basemap swap ---------------------------------------------------
  useEffect(() => {
    mapRef.current?.setStyle(styleFor(base));
  }, [base]);

  // ---- Markers: diff and update whenever live data changes -----------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentIds = new Set(companiesWithCoords.map((c) => c.id));

    // Remove markers for deleted/off-map records.
    markersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    // Add markers for new records.
    companiesWithCoords.forEach((company) => {
      if (markersRef.current.has(company.id)) return;

      const cat = toCatId(company.mapCategory);
      const el = buildMarkerEl(cat);

      el.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent map click → pendingCoord
        popupRef.current
          ?.setLngLat([company.longitude, company.latitude])
          .setHTML(popupHtml(company))
          .addTo(map);
      });
      el.addEventListener('mouseenter', () => {
        el.style.width = '32px';
        el.style.height = '32px';
      });
      el.addEventListener('mouseleave', () => {
        el.style.width = '26px';
        el.style.height = '26px';
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([company.longitude, company.latitude])
        .addTo(map);
      markersRef.current.set(company.id, marker);
    });
  }, [companiesWithCoords]);

  // ---- Marker visibility: react to filter/search changes -------------
  useEffect(() => {
    const visibleIds = new Set(visibleCompanies.map((c) => c.id));
    markersRef.current.forEach((marker, id) => {
      marker.getElement().style.display = visibleIds.has(id) ? '' : 'none';
    });
  }, [visibleCompanies]);

  // ---- Provisional marker (pending new store location) ---------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!isDefined(pendingCoord)) {
      provisionalRef.current?.remove();
      provisionalRef.current = null;
      return;
    }

    if (!isDefined(provisionalRef.current)) {
      const el = document.createElement('div');
      el.style.cssText = `
        width:28px;height:28px;border-radius:50%;
        background:#FEEA0F;border:3px solid #292629;
        box-shadow:0 0 0 5px rgba(254,234,15,.35),0 2px 8px rgba(0,0,0,.3);
        cursor:default;
      `;
      provisionalRef.current = new maplibregl.Marker({
        element: el,
        anchor: 'center',
      })
        .setLngLat(pendingCoord)
        .addTo(map);
    } else {
      provisionalRef.current.setLngLat(pendingCoord);
    }
  }, [pendingCoord]);

  // ---- Seed DIX30_PLACES as Company records --------------------------
  const handleSeedData = async () => {
    setIsSeeding(true);
    for (const place of DIX30_PLACES) {
      await createOneRecord({
        name: place.name,
        latitude: place.coord[1],
        longitude: place.coord[0],
        mapCategory: place.cat.toUpperCase(),
        mapDescription: place.desc,
      });
    }
    setIsSeeding(false);
    refetch({});
  };

  const toggleCat = (id: Dix30CategoryId) =>
    setActiveCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // ================================================================
  // Setup screen — shown while custom fields don't exist yet
  // ================================================================
  if (!isSetupDone) {
    return (
      <StyledSetupRoot>
        <PageTitle title="Quartier DIX30 — Configuration | Carbonleo" />
        <StyledSetupBox>
          <StyledSetupWordmark>
            <span>CARBON</span>
            <b>LEO</b>
          </StyledSetupWordmark>
          <StyledSetupTitle>Carte DIX30 — Configuration requise</StyledSetupTitle>
          <StyledSetupText>
            Pour activer la carte interactive, quatre champs personnalisés
            doivent être créés sur l&apos;objet <b>Entreprise</b> du CRM :
          </StyledSetupText>
          <StyledSetupList>
            <li>
              <b>latitude</b> / <b>longitude</b> — position GPS du commerce
            </li>
            <li>
              <b>mapCategory</b> — catégorie DIX30 (mode, resto, etc.)
            </li>
            <li>
              <b>mapDescription</b> — description courte visible sur la carte
            </li>
          </StyledSetupList>
          {setupError && <StyledSetupError>{setupError}</StyledSetupError>}
          <StyledSetupBtn
            type="button"
            onClick={runSetup}
            disabled={isRunningSetup}
          >
            {isRunningSetup
              ? 'Création des champs en cours…'
              : 'Configurer maintenant'}
          </StyledSetupBtn>
          <StyledSetupHint>
            Nécessite les droits d&apos;administrateur sur ce workspace.
          </StyledSetupHint>
        </StyledSetupBox>
      </StyledSetupRoot>
    );
  }

  // ================================================================
  // Main map view
  // ================================================================
  return (
    <StyledRoot>
      <PageTitle title="Quartier DIX30 — Carte interactive | Carbonleo" />

      {/* ---- Sidebar ---- */}
      <StyledSidebar>
        <StyledBrand>
          <StyledWordmark>
            <span>CARBON</span>
            <b>LEO</b>
          </StyledWordmark>
          <StyledBrandSub>Quartier DIX30 · Brossard, QC</StyledBrandSub>
        </StyledBrand>

        <StyledSearch>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une boutique, un resto…"
            autoComplete="off"
          />
        </StyledSearch>

        <StyledFilters>
          {ALL_CATS.map((id) => {
            const c = DIX30_CATEGORIES[id];
            return (
              <StyledChip
                key={id}
                data-on={activeCats.has(id) ? '1' : ''}
                onClick={() => toggleCat(id)}
                type="button"
              >
                <span style={{ background: c.color }} />
                {c.label}
              </StyledChip>
            );
          })}
        </StyledFilters>

        <StyledDirectory>
          <StyledDirHeader>
            <StyledCount>
              {visibleCompanies.length} lieu
              {visibleCompanies.length > 1 ? 'x' : ''}
            </StyledCount>

            {companiesWithCoords.length === 0 && (
              <StyledSeedBtn
                type="button"
                onClick={handleSeedData}
                disabled={isSeeding}
                title="Importe les boutiques DIX30 dans le CRM"
              >
                {isSeeding ? 'Import…' : '⬆ Importer DIX30'}
              </StyledSeedBtn>
            )}
          </StyledDirHeader>

          {visibleCompanies.length === 0 ? (
            <StyledEmpty>
              {companiesWithCoords.length === 0
                ? 'Aucune boutique — cliquez sur la carte pour en ajouter, ou importez les données DIX30.'
                : 'Aucun résultat. Ajustez votre recherche ou vos filtres.'}
            </StyledEmpty>
          ) : (
            visibleCompanies.map((company) => {
              const cat =
                DIX30_CATEGORIES[
                  toCatId(company.mapCategory)
                ];
              return (
                <StyledDirItem
                  key={company.id}
                  onClick={() => {
                    if (
                      !isDefined(company.longitude) ||
                      !isDefined(company.latitude)
                    )
                      return;
                    const map = mapRef.current;
                    if (!map) return;
                    map.flyTo({
                      center: [company.longitude, company.latitude],
                      zoom: Math.max(map.getZoom(), 16.5),
                      speed: 0.9,
                      essential: true,
                    });
                    popupRef.current
                      ?.setLngLat([company.longitude, company.latitude])
                      .setHTML(popupHtml(company))
                      .addTo(map);
                  }}
                >
                  <StyledDirPin
                    style={{
                      background: cat.color,
                      color: toCatId(company.mapCategory) === 'entree' ? '#292629' : '#fff',
                    }}
                  >
                    {cat.glyph}
                  </StyledDirPin>
                  <div>
                    <StyledDirName>{company.name ?? '–'}</StyledDirName>
                    <StyledDirCat>{cat.label}</StyledDirCat>
                    {company.mapDescription && (
                      <StyledDirDesc>{company.mapDescription}</StyledDirDesc>
                    )}
                  </div>
                </StyledDirItem>
              );
            })
          )}
        </StyledDirectory>
      </StyledSidebar>

      {/* ---- Map ---- */}
      <StyledMapWrap>
        <StyledMap ref={containerRef} />

        {isDefined(pendingCoord) && (
          <Dix30CreateStorePanel
            coord={pendingCoord}
            onClose={() => setPendingCoord(null)}
            onCreated={() => {
              setPendingCoord(null);
              refetch({});
            }}
          />
        )}

        {isDefined(editingCompany) && (
          <Dix30EditStorePanel
            company={editingCompany}
            onClose={() => setEditingCompany(null)}
            onSaved={() => {
              // Remove stale marker so the markers effect rebuilds it with
              // the updated category colour / name from the next refetch.
              const stale = markersRef.current.get(editingCompany.id);
              stale?.remove();
              markersRef.current.delete(editingCompany.id);
              setEditingCompany(null);
              refetch({});
            }}
            onDeleted={() => {
              setEditingCompany(null);
              refetch({});
            }}
          />
        )}

        <StyledBaseToggle>
          {(['light', 'satellite'] as BaseId[]).map((id) => (
            <button
              key={id}
              type="button"
              data-on={base === id ? '1' : ''}
              onClick={() => setBase(id)}
            >
              {id === 'light' ? 'Plan' : 'Satellite'}
            </button>
          ))}
        </StyledBaseToggle>

        {!isDefined(pendingCoord) && (
          <StyledAddHint>
            Cliquez sur la carte pour ajouter une boutique
          </StyledAddHint>
        )}

        <StyledLegend>
          <h4>Catégories</h4>
          {ALL_CATS.map((id) => (
            <div key={id}>
              <span style={{ background: DIX30_CATEGORIES[id].color }} />
              {DIX30_CATEGORIES[id].label}
            </div>
          ))}
        </StyledLegend>
      </StyledMapWrap>
    </StyledRoot>
  );
};

// ============================================================ Styles

const SIDEBAR_W = '340px';

const StyledSetupRoot = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: #292629;
`;

const StyledSetupBox = styled.div`
  width: 480px;
  background: #1e1c1e;
  border-radius: 20px;
  padding: 40px;
  color: #f5f5f5;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
`;

const StyledSetupWordmark = styled.div`
  font-size: 24px;
  letter-spacing: 0.06em;
  margin-bottom: 28px;
  span { font-weight: 400; }
  b { font-weight: 900; color: #feea0f; }
`;

const StyledSetupTitle = styled.h2`
  margin: 0 0 12px;
  font-size: 20px;
  font-weight: 900;
  line-height: 1.2;
`;

const StyledSetupText = styled.p`
  font-size: 14px;
  line-height: 1.6;
  color: #c7c7b2;
  margin: 0 0 16px;
`;

const StyledSetupList = styled.ul`
  font-size: 14px;
  color: #c7c7b2;
  line-height: 1.8;
  padding-left: 20px;
  margin: 0 0 24px;
  b { color: #feea0f; }
`;

const StyledSetupError = styled.div`
  background: rgba(220, 38, 38, 0.15);
  color: #fca5a5;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  margin-bottom: 16px;
`;

const StyledSetupBtn = styled.button`
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: #feea0f;
  color: #292629;
  font: inherit;
  font-size: 15px;
  font-weight: 900;
  cursor: pointer;
  &:hover:not(:disabled) { background: #fdf0a0; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const StyledSetupHint = styled.p`
  font-size: 12px;
  color: #6b6b68;
  text-align: center;
  margin: 12px 0 0;
`;

const StyledRoot = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: 'Satoshi', Inter, -apple-system, Arial, sans-serif;
  color: #292629;
`;

const StyledSidebar = styled.aside`
  width: ${SIDEBAR_W};
  flex: 0 0 ${SIDEBAR_W};
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  border-right: 1px solid rgba(41, 38, 41, 0.08);
`;

const StyledBrand = styled.div`
  padding: 16px 18px 12px;
  background: #292629;
  color: #f5f5f5;
`;

const StyledWordmark = styled.div`
  font-size: 20px;
  letter-spacing: 0.06em;
  span { font-weight: 400; }
  b { font-weight: 900; }
`;

const StyledBrandSub = styled.div`
  margin-top: 4px;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #c7c7b2;
`;

const StyledSearch = styled.div`
  padding: 14px 16px 8px;
  input {
    width: 100%;
    padding: 11px 14px;
    border: 1px solid rgba(41, 38, 41, 0.15);
    border-radius: 12px;
    font: inherit;
    font-size: 14px;
    background: #fff;
    outline: none;
    box-sizing: border-box;
    &:focus {
      border-color: #292629;
      box-shadow: 0 0 0 3px rgba(254, 234, 15, 0.35);
    }
  }
`;

const StyledFilters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 16px 12px;
  border-bottom: 1px solid rgba(41, 38, 41, 0.08);
`;

const StyledChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(41, 38, 41, 0.15);
  background: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  color: #292629;
  cursor: pointer;
  span {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex: 0 0 auto;
  }
  &[data-on='1'] {
    background: #292629;
    color: #f5f5f5;
    border-color: #292629;
  }
`;

const StyledDirectory = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px 16px;
`;

const StyledDirHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 8px 6px;
`;

const StyledCount = styled.div`
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8a8a85;
`;

const StyledSeedBtn = styled.button`
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(41, 38, 41, 0.2);
  background: #fff;
  color: #292629;
  cursor: pointer;
  &:hover:not(:disabled) { background: #feea0f; border-color: #feea0f; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const StyledEmpty = styled.div`
  padding: 24px 14px;
  text-align: center;
  color: #8a8a85;
  font-size: 13px;
  line-height: 1.5;
`;

const StyledDirItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 12px;
  border-radius: 12px;
  cursor: pointer;
  &:hover {
    background: #fff;
    box-shadow: 0 2px 8px rgba(41, 38, 41, 0.08);
  }
`;

const StyledDirPin = styled.div`
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 14px;
`;

const StyledDirName = styled.div`
  font-weight: 700;
  font-size: 14px;
  line-height: 1.25;
`;

const StyledDirCat = styled.div`
  font-size: 11px;
  color: #8a8a85;
  margin-top: 2px;
`;

const StyledDirDesc = styled.div`
  font-size: 12px;
  color: #555;
  margin-top: 3px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const StyledMapWrap = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
`;

const StyledMap = styled.div`
  position: absolute;
  inset: 0;
`;

const StyledBaseToggle = styled.div`
  position: absolute;
  right: 52px;
  top: 12px;
  display: flex;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 999px;
  box-shadow: 0 6px 24px rgba(41, 38, 41, 0.12);
  padding: 4px;
  z-index: 2;
  button {
    border: none;
    background: transparent;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 14px;
    border-radius: 999px;
    cursor: pointer;
    color: #292629;
  }
  button[data-on='1'] {
    background: #292629;
    color: #f5f5f5;
  }
`;

const StyledAddHint = styled.div`
  position: absolute;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(41, 38, 41, 0.82);
  color: #f5f5f5;
  font-size: 12px;
  font-weight: 600;
  padding: 7px 16px;
  border-radius: 999px;
  pointer-events: none;
  white-space: nowrap;
  z-index: 2;
  letter-spacing: 0.04em;
`;

const StyledLegend = styled.div`
  position: absolute;
  left: 12px;
  bottom: 28px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 12px;
  box-shadow: 0 6px 24px rgba(41, 38, 41, 0.12);
  padding: 12px 14px;
  font-size: 12px;
  max-width: 220px;
  z-index: 2;
  h4 {
    margin: 0 0 8px;
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8a8a85;
  }
  div {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 0;
  }
  div span {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    flex: 0 0 auto;
  }
`;
