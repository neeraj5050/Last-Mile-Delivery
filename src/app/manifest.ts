import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mappls Last-Mile Delivery Driver',
    short_name: 'Mappls Rider',
    description: 'Smart Last-Mile Route Optimizer & Delivery Companion powered by Mappls',
    start_url: '/driver',
    scope: '/',
    display: 'standalone',
    background_color: '#090d16',
    theme_color: '#10b981',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
