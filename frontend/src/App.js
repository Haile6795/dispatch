import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClientPage from './pages/ClientPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ClientPage />} />
      <Route path="/:clientSlug" element={<ClientPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
