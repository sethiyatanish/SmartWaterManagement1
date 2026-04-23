import React, { useEffect, useState, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getDocumentById, addSlide as addSlideApi } from '../services/api';

interface Slide {
    id: number;
    content: string;
    orderIndex: number;
}

interface Document {
    id: number;
    title: string;
    slides: Slide[];
}

interface ChatMessage {
    sender: string;
    text: string;
}

const Editor: React.FC<{ docId: number, username: string, onBack: () => void }> = ({ docId, username, onBack }) => {
    const [doc, setDoc] = useState<Document | null>(null);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [locks, setLocks] = useState<Record<number, string>>({});
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [newChatText, setNewChatText] = useState('');
    const [isChatOpen, setIsChatOpen] = useState(false);
    
    const stompClient = useRef<Client | null>(null);

    useEffect(() => {
        loadDoc();
        connectWebSocket();
        return () => {
            if (stompClient.current) {
                stompClient.current.deactivate();
            }
        };
    }, [docId]);

    const loadDoc = async () => {
        const data = await getDocumentById(docId);
        if (data) {
            setDoc(data);
        }
    };

    const connectWebSocket = () => {
        const HOST_IP = window.location.hostname;
        const client = new Client({
            brokerURL: `ws://${HOST_IP}:8080/ws-collab`, 
            webSocketFactory: () => new SockJS(`http://${HOST_IP}:8080/ws-collab`),
            onConnect: () => {
                client.subscribe(`/topic/document/${docId}`, (msg) => {
                    const payload = JSON.parse(msg.body);
                    updateLocalSlide(payload.slideId, payload.content);
                });

                client.subscribe(`/topic/document/${docId}/locks`, (msg) => {
                    const payload = JSON.parse(msg.body);
                    setLocks(prev => {
                        const newLocks = { ...prev };
                        if (payload.action === 'LOCK') newLocks[payload.slideId] = payload.username;
                        else delete newLocks[payload.slideId];
                        return newLocks;
                    });
                });

                client.subscribe(`/topic/document/${docId}/chat`, (msg) => {
                    setChatMessages(prev => [...prev, JSON.parse(msg.body)]);
                });
            }
        });

        client.activate();
        stompClient.current = client;
    };

    const sendLockMessage = (slideId: number, action: 'LOCK' | 'UNLOCK') => {
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/lock-slide/${docId}`,
                body: JSON.stringify({ slideId, username, action })
            });
        }
    };

    const sendChat = (e: React.FormEvent) => {
        e.preventDefault();
        const text = newChatText.trim();
        if (!text || !stompClient.current?.connected) return;
        stompClient.current.publish({
            destination: `/app/chat/${docId}`,
            body: JSON.stringify({ sender: username, text: text })
        });
        setNewChatText('');
    };

    const handleSlideSwitch = (newIndex: number) => {
        if (!doc || !doc.slides[newIndex]) return;
        
        // Unlock old slide
        if (doc.slides[currentSlideIndex]) {
            sendLockMessage(doc.slides[currentSlideIndex].id, 'UNLOCK');
        }
        
        setCurrentSlideIndex(newIndex);
        
        // Lock new slide
        sendLockMessage(doc.slides[newIndex].id, 'LOCK');
    };

    const updateLocalSlide = (slideId: number, content: string) => {
        setDoc(prev => {
            if (!prev) return null;
            return { ...prev, slides: prev.slides.map(s => s.id === slideId ? { ...s, content } : s) };
        });
    };

    const handleContentChange = (newContent: string) => {
        if (!doc) return;
        const currentSlide = doc.slides[currentSlideIndex];
        if (!currentSlide) return;
        
        updateLocalSlide(currentSlide.id, newContent);
        if (stompClient.current?.connected) {
            stompClient.current.publish({
                destination: `/app/edit-slide/${docId}`,
                body: JSON.stringify({ slideId: currentSlide.id, content: newContent })
            });
        }
    };

    const addNewSlide = async () => {
        const result = await addSlideApi(docId);
        if (result) {
            const data = await getDocumentById(docId);
            if (data) {
                setDoc(data);
                // The new slide is at the end
                const newIdx = data.slides.length - 1;
                setCurrentSlideIndex(newIdx);
                sendLockMessage(data.slides[newIdx].id, 'LOCK');
            }
        }
    };

    if (!doc) return <div style={{ padding: '100px', textAlign: 'center', color: 'white' }}>✨ Loading Workspace...</div>;

    const currentSlide = doc.slides[currentSlideIndex];
    const isLockedByOthers = !!(currentSlide && locks[currentSlide.id] && locks[currentSlide.id] !== username);
    
    let slideData = { title: '', body: '' };
    if (currentSlide) {
        try { slideData = JSON.parse(currentSlide.content); } catch (e) {}
    }

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw' }} className="nebula-gradient">
            {/* Sidebar */}
            <div style={{ width: '300px', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(30px)', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', padding: '25px', zIndex: 10 }}>
                <div style={{ marginBottom: '30px' }}>
                    <button onClick={onBack} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        ← Exit Editor
                    </button>
                </div>
                
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0 0 30px 0', color: 'white' }}>
                    {doc.title}
                </h2>
                
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px' }}>
                    {doc.slides.map((s, idx) => {
                        let sData = { title: '' };
                        try { sData = JSON.parse(s.content); } catch (e) {}
                        const isLocked = !!(locks[s.id] && locks[s.id] !== username);
                        return (
                            <div 
                                key={s.id} 
                                onClick={() => handleSlideSwitch(idx)}
                                style={{ 
                                    padding: '16px', cursor: 'pointer', borderRadius: '16px', marginBottom: '12px', transition: 'all 0.3s',
                                    background: currentSlideIndex === idx ? 'rgba(129, 140, 248, 0.2)' : 'rgba(255,255,255,0.03)',
                                    border: currentSlideIndex === idx ? '1px solid rgba(129, 140, 248, 0.4)' : '1px solid transparent',
                                    position: 'relative'
                                }}
                            >
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>SLIDE {idx + 1}</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'white' }}>{sData.title || 'Untitled'}</div>
                                {isLocked && (
                                    <div style={{ 
                                        position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)',
                                        background: '#ef4444', color: 'white', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px'
                                    }}>LOCKED</div>
                                )}
                            </div>
                        );
                    })}
                </div>
                
                <button onClick={addNewSlide} style={{ marginTop: '20px' }}>
                    + New Slide
                </button>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <header style={{ height: '80px', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(15, 23, 42, 0.4)' }}>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <button onClick={() => setIsChatOpen(!isChatOpen)} style={{ background: isChatOpen ? 'var(--primary)' : 'rgba(255,255,255,0.05)', boxShadow: 'none' }}>
                            💬 {isChatOpen ? 'Close Chat' : 'Chat'}
                        </button>
                        <div style={{ padding: '10px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.08)', fontSize: '0.9rem', color: 'white' }}>
                            <strong>{username}</strong>
                        </div>
                    </div>
                </header>

                <main style={{ flex: 1, padding: '60px', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '100%', maxWidth: '900px' }}>
                        {currentSlide && isLockedByOthers && (
                            <div className="glass-panel" style={{ padding: '15px 25px', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '15px', background: 'rgba(239, 68, 68, 0.2)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                                <span style={{ fontSize: '1.2rem' }}>🔒</span>
                                <div style={{ color: 'white' }}>
                                    <strong style={{ color: '#f87171' }}>{locks[currentSlide.id]}</strong> is editing this slide.
                                </div>
                            </div>
                        )}
                        
                        {currentSlide ? (
                            <div className="glass-panel" style={{ padding: '80px', minHeight: '600px', opacity: isLockedByOthers ? 0.5 : 1, transition: 'all 0.3s ease', background: 'rgba(255, 255, 255, 0.03)' }}>
                                <input 
                                    style={{ fontSize: '3.5rem', fontWeight: 700, width: '100%', border: 'none', background: 'transparent', marginBottom: '40px', color: 'white', outline: 'none' }}
                                    value={slideData.title}
                                    disabled={isLockedByOthers}
                                    onChange={(e) => handleContentChange(JSON.stringify({ ...slideData, title: e.target.value }))}
                                    placeholder="Slide Title"
                                />
                                <textarea 
                                    style={{ width: '100%', height: '400px', fontSize: '1.4rem', border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, outline: 'none', resize: 'none' }}
                                    value={slideData.body}
                                    disabled={isLockedByOthers}
                                    onChange={(e) => handleContentChange(JSON.stringify({ ...slideData, body: e.target.value }))}
                                    placeholder="Start typing ideas..."
                                />
                            </div>
                        ) : (
                            <div style={{ color: 'white', textAlign: 'center', marginTop: '100px' }}>Select or add a slide to start editing</div>
                        )}
                    </div>
                </main>

                {/* Chat Panel */}
                {isChatOpen && (
                    <div className="glass-panel" style={{ 
                        width: '350px', position: 'absolute', right: '40px', top: '90px', bottom: '40px', 
                        display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 1000,
                        background: 'rgba(30, 41, 59, 0.98)', border: '1px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                            <span>Live Chat</span>
                            <span style={{ cursor: 'pointer', padding: '0 5px' }} onClick={() => setIsChatOpen(false)}>✕</span>
                        </div>
                        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {chatMessages.map((m, i) => (
                                <div key={i} style={{ alignSelf: m.sender === username ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px', textAlign: m.sender === username ? 'right' : 'left' }}>{m.sender}</div>
                                    <div style={{ padding: '10px 14px', borderRadius: '14px', background: m.sender === username ? 'var(--primary)' : 'rgba(255,255,255,0.1)', fontSize: '0.9rem', color: 'white' }}>
                                        {m.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={sendChat} style={{ padding: '20px', background: 'rgba(15, 23, 42, 0.8)', display: 'flex', gap: '10px', zIndex: 1001 }}>
                            <input 
                                value={newChatText} 
                                onChange={(e) => setNewChatText(e.target.value)}
                                placeholder="Message..."
                                style={{ flex: 1, fontSize: '0.9rem', padding: '12px', background: 'rgba(255,255,255,0.05)', color: 'white' }}
                            />
                            <button 
                                type="submit" 
                                style={{ 
                                    padding: '10px 20px', minWidth: '70px', cursor: 'pointer',
                                    background: 'var(--primary)', border: 'none', color: 'white', borderRadius: '8px'
                                }}
                            >
                                Send
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Editor;
