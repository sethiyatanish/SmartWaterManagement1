import React, { useEffect, useState } from 'react';
import { getDocuments, createDocument } from '../services/api';

interface Document {
    id: number;
    title: string;
}

const Dashboard: React.FC<{ user: any, onSelectDoc: (id: number) => void, onOpenAdmin: () => void, onLogout: () => void }> = ({ user, onSelectDoc, onOpenAdmin, onLogout }) => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [newTitle, setNewTitle] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDocs();
    }, []);

    const loadDocs = async () => {
        setLoading(true);
        const docs = await getDocuments();
        setDocuments(docs);
        setLoading(false);
    };

    const handleCreate = async () => {
        if (!newTitle) return;
        await createDocument(newTitle);
        setNewTitle('');
        loadDocs();
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 20px' }} className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginBottom: '20px' }}>
                <span style={{ color: '#64748b' }}>Welcome, <strong>{user.fullName}</strong></span>
                <button onClick={onLogout} style={{ background: '#334155', padding: '5px 15px', fontSize: '0.8rem' }}>Logout</button>
            </div>
            
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 700, color: '#0f172a' }}>Projects</h1>
                    <p style={{ color: '#64748b', margin: '5px 0 0 0' }}>Manage and collaborate on your presentations.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {user.role === 'ADMIN' && (
                        <>
                            <input 
                                type="text" 
                                value={newTitle} 
                                onChange={(e) => setNewTitle(e.target.value)} 
                                placeholder="New Presentation Title"
                                style={{ width: '250px' }}
                            />
                            <button onClick={handleCreate}>+ Create</button>
                            <button onClick={onOpenAdmin} style={{ background: '#0f172a' }}>⚙ Admin Panel</button>
                        </>
                    )}
                </div>
            </header>

            {loading ? (
                <p>Loading projects...</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px' }}>
                    {documents.map(doc => (
                        <div key={doc.id} className="glass-panel" style={{ padding: '25px', transition: 'transform 0.2s', cursor: 'default' }}>
                            <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📊</div>
                            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.25rem' }}>{doc.title}</h3>
                            <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '20px' }}>
                                Last edited just now • 2 collaborators
                            </p>
                            <button 
                                onClick={() => onSelectDoc(doc.id)} 
                                style={{ width: '100%', background: 'white', color: '#6366f1', border: '1px solid #e2e8f0' }}
                            >
                                Open Editor
                            </button>
                        </div>
                    ))}
                    {documents.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px', color: '#64748b' }}>
                            No projects yet. Create your first presentation to get started!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
