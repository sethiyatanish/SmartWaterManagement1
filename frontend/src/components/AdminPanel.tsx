import React, { useEffect, useState } from 'react';
import { getUsers, deleteUser } from '../services/api';

const AdminPanel: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [users, setUsers] = useState<any[]>([]);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        const data = await getUsers();
        setUsers(data);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            await deleteUser(id);
            loadUsers();
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 20px' }} className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 700 }}>Admin Panel</h1>
                <button onClick={onBack} style={{ background: '#334155' }}>Back to Dashboard</button>
            </header>

            <div className="glass-panel" style={{ padding: '30px' }}>
                <h3>Manage Users</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '12px' }}>Name</th>
                            <th style={{ padding: '12px' }}>Username</th>
                            <th style={{ padding: '12px' }}>Email</th>
                            <th style={{ padding: '12px' }}>Role</th>
                            <th style={{ padding: '12px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '12px' }}>{u.fullName}</td>
                                <td style={{ padding: '12px' }}>{u.username}</td>
                                <td style={{ padding: '12px' }}>{u.email}</td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{ 
                                        padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem',
                                        background: u.role === 'ADMIN' ? '#fee2e2' : '#f0f9ff',
                                        color: u.role === 'ADMIN' ? '#991b1b' : '#075985'
                                    }}>
                                        {u.role}
                                    </span>
                                </td>
                                <td style={{ padding: '12px' }}>
                                    {u.role !== 'ADMIN' && (
                                        <button 
                                            onClick={() => handleDelete(u.id)}
                                            style={{ background: '#ef4444', padding: '6px 12px', fontSize: '0.8rem' }}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminPanel;
