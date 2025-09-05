/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// FIX: Corrected import path for types.
import { Artist, User } from '../types';

export const initialArtists: Artist[] = [
  {
    artistId: 'artist123',
    artistName: 'Jane Doe',
    profilePictureUrl: 'https://i.pravatar.cc/150?u=jane-doe',
    studioName: 'Ink & Arrow',
    location: 'Brooklyn, NY',
    specialties: ['Fine Line', 'Botanical', 'Minimalist'],
    styleDescription: 'Specializes in delicate, single-needle tattoos with a focus on nature and organic forms. Her work is known for its clean lines and subtle shading.',
    yearsExperience: 8,
    bookingStatus: 'Books Open',
    ratingSummary: '4.9/5 stars based on 150+ reviews. Praised for her gentle touch and collaborative design process.',
    portfolioImageUrls: ['https://images.pexels.com/photos/1616113/pexels-photo-1616113.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'],
    contactInfo: [
      { type: 'email', value: 'jane.doe.artist@example.com' },
      { type: 'instagram', value: '@janedoe.inks' },
      { type: 'website', value: 'https://janedoeinks.com' }
    ],
    phoneNumber: '555-123-4567',
    depositAmount: 150,
  },
  {
    artistId: 'artist456',
    artistName: 'Carlos Ray',
    // FIX: Add missing profilePictureUrl property.
    profilePictureUrl: 'https://i.pravatar.cc/150?u=carlos-ray',
    studioName: 'Crimson Tide Tattoo',
    location: 'Miami, FL',
    specialties: ['American Traditional', 'Neo-Traditional', 'Color'],
    styleDescription: 'Bold lines and vibrant colors define Carlos\'s classic American Traditional style. He enjoys creating timeless designs with a modern twist.',
    yearsExperience: 15,
    bookingStatus: 'Books Closed',
    ratingSummary: '5/5 stars. Known for his efficiency, bold application, and long-lasting tattoos.',
    portfolioImageUrls: ['https://images.pexels.com/photos/3268732/pexels-photo-3268732.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'],
    contactInfo: [
      { type: 'email', value: 'carlos.ray.tattoo@example.com' },
      { type: 'instagram', value: '@carlosrayart' },
    ],
    phoneNumber: '555-987-6543',
    depositAmount: 200,
  }
];

// FIX: Reconstructed the initialUsers array which was corrupted, causing a type error.
export const initialUsers: User[] = [
    {
        uid: 'admin001',
        sub: 'admin001',
        name: 'Admin User',
        email: 'admin@inkgenius.ai',
        picture: 'https://i.pravatar.cc/150?u=admin',
        passwordHash: '12345', // In a real app, this would be a secure hash
        permissions: {
            canManageUsers: true,
            canManageArtists: true,
            canViewAnalytics: true,
            canAccessArtistDashboard: false,
            canCreateDesigns: true,
        }
    },
    {
        uid: 'artist123',
        sub: 'artist123',
        name: 'Jane Doe',
        email: 'artist@inkgenius.ai',
        picture: 'https://i.pravatar.cc/150?u=jane-doe',
        passwordHash: '12345',
        permissions: {
            canManageUsers: false,
            canManageArtists: false,
            canViewAnalytics: false,
            canAccessArtistDashboard: true,
            canCreateDesigns: true,
        }
    },
    {
        uid: 'client001',
        sub: 'client001',
        name: 'Client User',
        email: 'client@inkgenius.ai',
        picture: 'https://i.pravatar.cc/150?u=client',
        passwordHash: '12345',
        permissions: {
            canManageUsers: false,
            canManageArtists: false,
            canViewAnalytics: false,
            canAccessArtistDashboard: false,
            canCreateDesigns: true,
        }
    }
];
