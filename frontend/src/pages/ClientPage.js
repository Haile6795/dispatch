import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getClientBySlug } from '../data/clientsConfig';
import { accentVars } from '../utils/color';
import PreviewBanner from '../components/PreviewBanner';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ServicesGrid from '../components/ServicesGrid';
import Reviews from '../components/Reviews';
import CoverageMap from '../components/CoverageMap';
import FleetSection from '../components/FleetSection';
import FleetModal from '../components/FleetModal';
import Footer from '../components/Footer';
import NotFound from './NotFound';

export default function ClientPage() {
  const { clientSlug } = useParams();
  const client = getClientBySlug(clientSlug);
  const [fleetOpen, setFleetOpen] = useState(false);

  // Accent variables live on <html> so portaled modals inherit them too.
  useEffect(() => {
    if (!client) return undefined;
    const root = document.documentElement;
    const vars = accentVars(client.accentColor);
    Object.keys(vars).forEach((key) => root.style.setProperty(key, vars[key]));
    document.title = `${client.businessName} | Mobile Diesel & Heavy Truck Repair`;
    return () => {
      Object.keys(vars).forEach((key) => root.style.removeProperty(key));
    };
  }, [client]);

  useEffect(() => {
    setFleetOpen(false);
  }, [clientSlug]);

  if (!client) {
    return <NotFound slug={clientSlug} />;
  }

  return (
    <>
      <PreviewBanner key={client.slug} businessName={client.businessName} />
      <Navbar key={client.slug} client={client} />
      <main>
        <Hero key={client.slug} client={client} />
        <ServicesGrid client={client} />
        <Reviews client={client} />
        <CoverageMap key={client.slug} client={client} />
        <FleetSection client={client} onRequest={() => setFleetOpen(true)} />
      </main>
      <Footer client={client} />
      <FleetModal key={client.slug} client={client} open={fleetOpen} onClose={() => setFleetOpen(false)} />
    </>
  );
}
