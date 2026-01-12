'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CreateItemSidebar from './components/CreateItemSidebar';
import EditItemSidebar from './components/EditItemSidebar';
import UserMenu from './components/UserMenu';
import { useAuth } from './contexts/AuthContext';
import { getItems } from './services/items';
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

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadItems();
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
          <UserMenu />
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
