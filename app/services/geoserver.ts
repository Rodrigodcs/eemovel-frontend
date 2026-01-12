import { apiRequest } from '../utils/api';

export interface GeoServerInfo {
    wms_url: string;
    wfs_url: string;
    workspace: string;
    layer: string;
}

export async function getGeoServerInfo(): Promise<GeoServerInfo> {
    const response = await apiRequest('/geoserver/info', {
        method: 'GET',
    });
    return response.json();
}

export async function configureGeoServer(): Promise<GeoServerInfo> {
    const response = await apiRequest('/geoserver/configure', {
        method: 'POST',
    });
    return response.json();
}

