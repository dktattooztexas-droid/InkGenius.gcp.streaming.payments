/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { getUsers } from '../../services/geminiService';
import { User } from '../../types';
import Spinner from '../Spinner';

const UserManagementTab: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            setIsLoading(true);
            const allUsers = await getUsers();
            setUsers(allUsers);
            setIsLoading(false);
        };
        fetchUsers();
    }, []);

    const getRole = (user: User) => {
        if (user.permissions.canViewAnalytics) return 'Admin';
        if (user.permissions.canAccessArtistDashboard) return 'Artist';
        return 'Client';
    }

    if (isLoading) {
        return <div className="flex justify-center p-8"><Spinner /></div>;
    }

    return (
        <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-400 mb-6">User Management</h2>
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-300">Name</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Email</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Role</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700/50">
                            {users.map(user => (
                                <tr key={user.sub} className="hover:bg-gray-800">
                                    <td className="p-4 text-gray-200">{user.name}</td>
                                    <td className="p-4 text-gray-400">{user.email}</td>
                                    <td className="p-4 text-gray-300">{getRole(user)}</td>
                                    <td className="p-4">
                                        <button className="text-sm font-medium text-amber-400 hover:text-amber-300">Edit Permissions</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserManagementTab;
