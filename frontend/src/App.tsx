import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import Auth from './components/Auth';
import AdminPanel from './components/AdminPanel';

function App() {
  const [user, setUser] = useState<any | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('collab_user_data');
    if (savedUser) {
        setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuthSuccess = (userData: any) => {
    setUser(userData);
    localStorage.setItem('collab_user_data', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('collab_user_data');
  };

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  if (isAdminOpen) {
    return <AdminPanel onBack={() => setIsAdminOpen(false)} />;
  }

  return (
    <div className="App">
      {!selectedDocId ? (
        <Dashboard 
            user={user} 
            onSelectDoc={(id) => setSelectedDocId(id)} 
            onOpenAdmin={() => setIsAdminOpen(true)}
            onLogout={handleLogout}
        />
      ) : (
        <Editor 
            docId={selectedDocId} 
            username={user.username}
            onBack={() => setSelectedDocId(null)} 
        />
      )}
    </div>
  );
}

export default App;
