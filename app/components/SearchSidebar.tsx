'use client';

import { FormEvent, useEffect, useState } from 'react';

interface SearchSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onSearch: (lat: number, lng: number, radius: number) => void;
    initialLat?: number;
    initialLng?: number;
}

export default function SearchSidebar({
    isOpen,
    onClose,
    onSearch,
    initialLat,
    initialLng,
}: SearchSidebarProps) {
    const [formData, setFormData] = useState({
        latitude: '',
        longitude: '',
        radius: '1000',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialLat !== undefined && initialLng !== undefined) {
            setFormData((prev) => ({
                ...prev,
                latitude: initialLat.toString(),
                longitude: initialLng.toString(),
            }));
        }
    }, [initialLat, initialLng]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const lat = parseFloat(formData.latitude);
        const lng = parseFloat(formData.longitude);
        const radius = parseFloat(formData.radius);

        if (isNaN(lat) || isNaN(lng)) {
            setError('Latitude e longitude devem ser números válidos');
            setLoading(false);
            return;
        }

        if (lat < -90 || lat > 90) {
            setError('Latitude deve estar entre -90 e 90');
            setLoading(false);
            return;
        }

        if (lng < -180 || lng > 180) {
            setError('Longitude deve estar entre -180 e 180');
            setLoading(false);
            return;
        }

        if (isNaN(radius) || radius <= 0) {
            setError('O raio deve ser um número positivo');
            setLoading(false);
            return;
        }

        try {
            onSearch(lat, lng, radius);
            setLoading(false);
        } catch (err: any) {
            setError(err.message || 'Erro ao buscar itens');
            setLoading(false);
        }
    };

    return (
        <div
            className={`fixed right-0 top-20 h-[80vh] w-1/4 bg-slate-800 border-l border-slate-700 shadow-2xl overflow-y-auto transition-transform duration-300 ease-in-out z-50 ${isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
        >
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-blue-400">Buscar Itens</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-200 text-2xl transition-colors"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-4">
                        <p className="text-sm text-blue-300">
                            💡 Dica: Clique no mapa para atualizar as coordenadas automaticamente
                        </p>
                    </div>

                    <div>
                        <label htmlFor="latitude" className="block text-sm font-medium text-slate-300 mb-1">
                            Latitude *
                        </label>
                        <input
                            id="latitude"
                            type="number"
                            step="any"
                            required
                            value={formData.latitude}
                            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-500"
                            placeholder="-24.9537"
                        />
                    </div>

                    <div>
                        <label htmlFor="longitude" className="block text-sm font-medium text-slate-300 mb-1">
                            Longitude *
                        </label>
                        <input
                            id="longitude"
                            type="number"
                            step="any"
                            required
                            value={formData.longitude}
                            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-500"
                            placeholder="-53.4690"
                        />
                    </div>

                    <div>
                        <label htmlFor="radius" className="block text-sm font-medium text-slate-300 mb-1">
                            Raio (metros) *
                        </label>
                        <input
                            id="radius"
                            type="number"
                            step="100"
                            min="100"
                            required
                            value={formData.radius}
                            onChange={(e) => setFormData({ ...formData, radius: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 text-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-500"
                            placeholder="1000"
                        />
                        <p className="text-xs text-slate-400 mt-1">
                            Distância em metros do ponto central
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            {loading ? 'Buscando...' : 'Buscar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

