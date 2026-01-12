'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CreateItemSidebar from './components/CreateItemSidebar';
import EditItemSidebar from './components/EditItemSidebar';
import UserMenu from './components/UserMenu';
import { useAuth } from './contexts/AuthContext';
import { getItems } from './services/items';
import { getGeoServerInfo, configureGeoServer, GeoServerInfo } from './services/geoserver';
import { Item } from './types';

const Map = dynamic(() => import('./components/Map'), {
  ssr: false,
});

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateSidebar, setShowCreateSidebar] = useState(false);
  const [showEditSidebar, setShowEditSidebar] = useState(false);
  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [useGeoServer, setUseGeoServer] = useState(false);
  const [geoserverInfo, setGeoserverInfo] = useState<GeoServerInfo | null>(null);
  const [geoserverLoading, setGeoserverLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadItems();
      loadGeoServerInfo();
    }
  }, [isAuthenticated]);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await getItems();
      setItems(data);
    } catch (error) {
      console.error('Erro ao carregar itens:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGeoServerInfo = async () => {
    try {
      const info = await getGeoServerInfo();
      setGeoserverInfo(info);
    } catch (error) {
      console.error('Erro ao carregar informações do GeoServer:', error);
    }
  };

  const handleConfigureGeoServer = async () => {
    try {
      setGeoserverLoading(true);
      const info = await configureGeoServer();
      setGeoserverInfo(info);
      alert('GeoServer configurado com sucesso!');
    } catch (error) {
      console.error('Erro ao configurar GeoServer:', error);
      alert('Erro ao configurar GeoServer. Verifique se o GeoServer está rodando.');
    } finally {
      setGeoserverLoading(false);
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    setClickedLocation({ lat, lng });
    setShowCreateSidebar(true);
    setShowEditSidebar(false);
    setSelectedItem(null);
  };

  const handleMarkerClick = (item: Item) => {
    setSelectedItem(item);
    setShowEditSidebar(true);
    setShowCreateSidebar(false);
    setClickedLocation(null);
  };

  const handleCreateSuccess = (newItem: Item) => {
    setItems((prev) => [...prev, newItem]);
    setShowCreateSidebar(false);
    setClickedLocation(null);
  };

  const handleEditSuccess = (updatedItem: Item) => {
    setItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
    setShowEditSidebar(false);
    setSelectedItem(null);
  };

  const handleDeleteSuccess = (deletedItemId: number) => {
    setItems((prev) => prev.filter((item) => item.id !== deletedItemId));
    setShowEditSidebar(false);
    setSelectedItem(null);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900">
      <header className="bg-slate-800 shadow-lg border-b border-slate-700 h-20">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-400">EEmovel</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">GeoServer</label>
              <button
                onClick={() => setUseGeoServer(!useGeoServer)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  useGeoServer ? 'bg-blue-500' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    useGeoServer ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {!geoserverInfo && (
              <button
                onClick={handleConfigureGeoServer}
                disabled={geoserverLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm disabled:opacity-50"
              >
                {geoserverLoading ? 'Configurando...' : 'Configurar GeoServer'}
              </button>
            )}
            <UserMenu />
          </div>
        </div>
      </header>
      <main className="flex-1 relative">
        <div className="w-full h-[80vh] border-4 border-red-500 relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-slate-400">Carregando mapa...</p>
            </div>
          ) : (
            <Map
              items={items}
              onMapClick={handleMapClick}
              onMarkerClick={handleMarkerClick}
              clickedPosition={clickedLocation}
              useGeoServer={useGeoServer}
              geoserverWmsUrl={geoserverInfo?.wms_url}
              geoserverLayer={`${geoserverInfo?.workspace}:${geoserverInfo?.layer}`}
            />
          )}
        </div>

        <CreateItemSidebar
          isOpen={showCreateSidebar}
          onClose={() => {
            setShowCreateSidebar(false);
            setClickedLocation(null);
          }}
          onSuccess={handleCreateSuccess}
          initialLat={clickedLocation?.lat}
          initialLng={clickedLocation?.lng}
        />

        <EditItemSidebar
          isOpen={showEditSidebar}
          onClose={() => {
            setShowEditSidebar(false);
            setSelectedItem(null);
          }}
          onSuccess={handleEditSuccess}
          onDelete={handleDeleteSuccess}
          item={selectedItem}
        />
      </main>
    </div>
  );
}
