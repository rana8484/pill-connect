import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import { pharmacyService } from '../../api/pharmacy';
import {type Pharmacy } from '../../types/Pharmacy';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

export const PharmaciesMap = () => {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);

  useEffect(() => {
    const fetchPharmacies = async () => {
      try {
        const res = await pharmacyService.getAllPharmacies();
        setPharmacies(res.data);
      } catch (error) {
        console.error('Error fetching pharmacies:', error);
      }
    };
    fetchPharmacies();
  }, []);

  return (
    <MapContainer
      center={[33.8938, 35.5018]} 
      zoom={12}
      style={{ height: '100vh', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {pharmacies.map((pharmacy) => (
        <Marker
          key={pharmacy.id}
          position={[
            pharmacy.latitude ?? 33.8938,
            pharmacy.longitude ?? 35.5018,
          ]}
        >
          <Popup>
            <strong>{pharmacy.name}</strong>
            <br />
            📧 {pharmacy.email}
            <br />
            📞 {pharmacy.phone}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

