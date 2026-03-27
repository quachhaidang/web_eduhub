import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const categories = [
    { id: 'Công nghệ thôgn tin', name: 'Công Nghệ Thông Tin', icon: 'ph-code' },
    { id: 'Tiếng Anh', name: 'Tiếng Anh', icon: 'ph-translate' },
    { id: 'Kỹ thuật ', name: 'Kỹ thuật', icon: 'ph-scales' },
    { id: 'Toán', name: 'Toán học', icon: 'ph-function' }
];

const colors = ['text-blue-400 bg-blue-400/10', 'text-purple-400 bg-purple-400/10', 'text-pink-400 bg-pink-400/10', 'text-emerald-400 bg-emerald-400/10', 'text-amber-400 bg-amber-400/10'];

export default function App() {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [isLoginView, setIsLoginView] = useState(true);

    if (!token || !user) return <AuthScreen isLoginView={isLoginView} setIsLoginView={setIsLoginView} setAuth={(data) => {
        setUser(data.user); setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user)); localStorage.setItem('token', data.token);
    }} />;

    return <Dashboard user={user} setAuth={() => {
        setUser(null); setToken(null);
        localStorage.removeItem('user'); localStorage.removeItem('token');
    }} token={token} />;
}

// ================= AUTHENTICATION VIEW =================
function AuthScreen({ isLoginView, setIsLoginView, setAuth }) {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLoginView) {
                const { data } = await axios.post(`${API_URL}/auth/login`, { email: formData.email, password: formData.password });
                setAuth(data);
            } else {
                await axios.post(`${API_URL}/auth/register`, formData);
                alert('Đăng ký thành công, vui lòng đăng nhập!');
                setIsLoginView(true);
            }
        } catch (err) { setError(err.response?.data?.message || 'Có lỗi xảy ra!'); }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-4 relative w-full h-full z-10">
            <div className="glass p-8 md:p-10 rounded-3xl w-full max-w-md shadow-2xl relative z-20 transition-all duration-500 animate-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 mb-5">
                        <i class="ph ph-shield-check text-4xl text-white"></i>
                    </div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">Edu Hub </h2>
                    <p className="text-indigo-200/80 mt-2">{isLoginView ? 'Đăng nhập để học tập' : 'Tạo tài khoản mới'}</p>
                </div>

                {error && <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3.5 rounded-xl mb-6 text-sm flex items-center gap-2"><i class="ph ph-warning-circle text-lg"></i> {error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLoginView && (
                        <div className="relative group">
                            <i class="ph ph-user absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-purple-400 transition-colors"></i>
                            <input className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all placeholder:text-white/30"
                                placeholder="Tên hiển thị" required onChange={e => setFormData({ ...formData, username: e.target.value })} />
                        </div>
                    )}
                    <div className="relative group">
                        <i class="ph ph-envelope-simple absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-purple-400 transition-colors"></i>
                        <input className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all placeholder:text-white/30"
                            type="email" placeholder="Email đăng nhập" required onChange={e => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                    <div className="relative group">
                        <i class="ph ph-lock-key absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-purple-400 transition-colors"></i>
                        <input className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all placeholder:text-white/30"
                            type="password" placeholder="Mật khẩu" required onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </div>

                    <button className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white py-3.5 rounded-xl font-semibold shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] transition-all btn-ripple border border-purple-400/30 mt-2">
                        {isLoginView ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản'}
                    </button>
                </form>

                <p className="text-center text-white/50 mt-6 text-sm">
                    {isLoginView ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
                    <span className="text-purple-400 font-medium cursor-pointer hover:underline hover:text-purple-300 transition-colors" onClick={() => setIsLoginView(!isLoginView)}>
                        {isLoginView ? 'Đăng ký' : 'Đăng nhập'}
                    </span>
                </p>
            </div>
        </div>
    );
}

// ================= DASHBOARD VIEW =================
function Dashboard({ user, setAuth, token }) {
    const [docs, setDocs] = useState([]);
    const [category, setCategory] = useState('CNTT');
    const [modalOpen, setModalOpen] = useState(false);
    const [chatModalOpen, setChatModalOpen] = useState(false);
    const [editingDoc, setEditingDoc] = useState(null); // null means adding new, object means editing
    const [previewDoc, setPreviewDoc] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => { fetchDocs(); }, []);

    const fetchDocs = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/docs`, { headers: { Authorization: `Bearer ${token}` } });
            setDocs(Array.isArray(data) ? data : []);
        } catch (err) { alert('Phiên đăng nhập hết hạn!'); setAuth(null); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Bạn có chắc xoá tài liệu này vĩnh viễn?')) return;
        await axios.delete(`${API_URL}/docs/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        fetchDocs();
    };

    const handleCategoryChange = (catId) => {
        if (catId === category || isTransitioning) return;
        setIsTransitioning(true);
        setCategory(catId);
        if (window.innerWidth < 768) setIsSidebarOpen(false);

        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setIsTransitioning(false);
            // Artificial delay to show the "cool" hamster loader
        }, 300);
    };

    const openAddModal = () => {
        setEditingDoc(null);
        setModalOpen(true);
    };

    const openEditModal = (doc) => {
        setEditingDoc(doc);
        setModalOpen(true);
    };

    const filteredDocs = docs.filter(d =>
        d?.category === category &&
        d?.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const currentCatObj = categories.find(c => c.id === category);

    return (
        <div className="flex h-screen w-full overflow-hidden text-slate-100">
            {/* Mobile Overlay */}
            <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)}></div>

            {/* Sidebar - fixed 250px */}
            <aside className={`glass w-[260px] flex-shrink-0 h-full fixed md:relative top-0 left-0 z-50 flex flex-col border-r border-white/10 transition-transform duration-300 ease-out shadow-[4px_0_24px_rgba(0,0,0,0.2)] ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <div className="p-5 flex items-center justify-between border-b border-white/10 h-[70px]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <i className="ph ph-books text-2xl text-white"></i>
                        </div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200 tracking-tight">Edu Hub</h1>
                    </div>
                    <button className="md:hidden text-white/70 hover:text-white btn-ripple" onClick={() => setIsSidebarOpen(false)}>
                        <i className="ph ph-x text-2xl"></i>
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    {categories.map(c => (
                        <button key={c.id} onClick={() => handleCategoryChange(c.id)}
                            className={`sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left border border-transparent text-white/70 hover:text-white ${category === c.id ? 'active text-white' : ''}`}>
                            <i className={`ph ${c.icon} text-xl`}></i>
                            <span className="font-medium text-sm">{c.name}</span>
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <div className="glass rounded-xl p-3 flex items-center justify-between group cursor-pointer hover:bg-white/5 transition relative">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-purple-500/30 flex items-center justify-center text-white font-bold uppercase border border-purple-400/30">
                                {user?.username?.charAt(0) || 'U'}
                            </div>
                            <div className="hidden lg:block overflow-hidden">
                                <p className="text-sm font-semibold truncate max-w-[100px]">{user?.username || 'User'}</p>
                                <p className="text-xs text-indigo-300 capitalize">{user?.role || 'Member'}</p>
                            </div>
                        </div>
                        <button onClick={() => setAuth(null)} className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all btn-ripple shrink-0" title="Đăng xuất">
                            <i className="ph ph-sign-out text-lg"></i>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
                {/* Top Header */}
                <header className="glass h-[70px] flex-shrink-0 border-b border-white/10 flex items-center justify-between px-4 lg:px-6 z-20">
                    <div className="flex items-center gap-3 w-full lg:w-auto flex-1">
                        <button className="md:hidden text-white/80 hover:text-white btn-ripple p-1" onClick={() => setIsSidebarOpen(true)}>
                            <i className="ph ph-list text-2xl"></i>
                        </button>

                        {/* Search Bar - Header integrated */}
                        <div className="input__container w-full z-10">
                            <div className="shadow__input"></div>
                            <button className="input__button__shadow flex-shrink-0">
                                <i className="ph ph-magnifying-glass text-indigo-900 font-bold text-lg"></i>
                            </button>
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Tìm kiếm tài liệu, bài giảng..." className="input__search w-full bg-transparent text-indigo-900 placeholder:text-indigo-900/60 font-medium text-sm" />
                        </div>

                        {/* Chat Button - Next to Search */}
                        <button onClick={() => setChatModalOpen(true)} className="w-11 h-11 rounded-2xl glass border border-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-all shadow-lg hover:shadow-purple-500/20 btn-ripple shrink-0 ml-2" title="Chat với mọi người">
                            <i className="ph ph-chat-centered-text text-2xl"></i>
                        </button>
                    </div>

                    <div className="flex items-center gap-3 ml-4">
                        {user?.role === 'admin' && (
                            <button onClick={openAddModal} className="btn-custom-add hidden sm:flex">
                                <span className="label">
                                    <i className="ph ph-plus-circle text-lg"></i> Thêm File
                                </span>
                                <span className="gradient-container">
                                    <span className="gradient"></span>
                                </span>
                            </button>
                        )}
                        <button className="w-9 h-9 rounded-full glass flex flex-shrink-0 items-center justify-center text-white/80 hover:text-white hover:bg-white/10 btn-ripple relative">
                            <i className="ph ph-bell text-lg"></i>
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
                        </button>
                        {/* Mobile Admin Add Button */}
                        {user?.role === 'admin' && (
                            <button onClick={openAddModal} className="sm:hidden flex items-center justify-center w-9 h-9 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 rounded-xl text-sm font-semibold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] border border-emerald-400/30 btn-ripple shrink-0">
                                <i className="ph ph-plus text-lg text-white"></i>
                            </button>
                        )}
                    </div>
                </header>

                {/* Dynamic Content Area */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-6 relative scroll-smooth bg-transparent">
                    <div className="mb-6">
                        <h2 className="text-3xl font-bold tracking-tight mb-1 animate-in leading-tight">{currentCatObj?.name}</h2>
                        <p className="text-sm text-indigo-200/80 animate-in" style={{ animationDelay: '100ms' }}>Quản lý và tra cứu tài liệu dễ dàng</p>
                    </div>

                    {/* Loading overlay */}
                    {isLoading && (
                        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-brand-base/40 backdrop-blur-md rounded-2xl">
                            <div aria-label="Orange and tan hamster running in a metal wheel" role="img" className="wheel-and-hamster scale-75 sm:scale-100">
                                <div className="wheel"></div>
                                <div className="hamster">
                                    <div className="hamster__body">
                                        <div className="hamster__head">
                                            <div className="hamster__ear"></div>
                                            <div className="hamster__eye"></div>
                                            <div className="hamster__nose"></div>
                                        </div>
                                        <div className="hamster__limb hamster__limb--fr"></div>
                                        <div className="hamster__limb hamster__limb--fl"></div>
                                        <div className="hamster__limb hamster__limb--br"></div>
                                        <div className="hamster__limb hamster__limb--bl"></div>
                                        <div className="hamster__tail"></div>
                                    </div>
                                </div>
                                <div className="spoke"></div>
                            </div>
                        </div>
                    )}

                    {/* Grid container */}
                    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 pb-8 ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}>
                        {filteredDocs.length === 0 ? (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center opacity-60">
                                <i className="ph ph-folder-dashed text-6xl text-white/30 mb-4"></i>
                                <p className="text-xl">Không tìm thấy tài liệu nào.</p>
                            </div>
                        ) : filteredDocs.map((doc, i) => (
                            <div key={doc._id} className="doc-card glass rounded-2xl p-5 flex flex-col h-[260px] animate-in" style={{ animationDelay: `${(i * 100) % 600}ms` }}>
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[i % colors.length]} shadow-inner flex-shrink-0`}>
                                        <i className="ph ph-file-text text-xl"></i>
                                    </div>
                                    {user?.role === 'admin' ? (
                                        <div className="flex gap-1 bg-black/20 rounded-lg p-1 border border-white/5">
                                            <button onClick={() => openEditModal(doc)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-white/60 hover:text-blue-400 transition-colors btn-ripple" title="Sửa">
                                                <i className="ph ph-pencil-simple text-base"></i>
                                            </button>
                                            <button onClick={() => handleDelete(doc._id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-white/60 hover:text-red-400 transition-colors btn-ripple" title="Xóa">
                                                <i className="ph ph-trash text-base"></i>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="w-7 h-7 flex items-center justify-center text-white/30">
                                            <i className="ph ph-dots-three-outline-vertical text-lg"></i>
                                        </div>
                                    )}
                                </div>

                                <h3 className="text-base font-bold text-white mb-1.5 line-clamp-2 leading-snug" title={doc?.title}>{doc?.title}</h3>
                                <p className="text-xs text-indigo-200/60 line-clamp-3 mb-4 flex-1">{doc?.description}</p>

                                <div className="flex items-center gap-2 mt-auto">
                                    <button onClick={() => setPreviewDoc(doc)} className="flex-1 btn-ripple py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                                        <i className="ph ph-eye text-sm"></i> Xem
                                    </button>
                                    <button onClick={() => {
                                        if (!doc.fileUrl) return alert('Tài liệu này chưa có file đính kèm!');
                                        const a = document.createElement('a');
                                        a.href = doc.fileUrl;
                                        a.download = doc.title;
                                        a.target = '_blank';
                                        document.body.appendChild(a);
                                        a.click();
                                        document.body.removeChild(a);
                                    }} className="flex-1 btn-ripple py-2 rounded-xl bg-linear-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white text-xs font-semibold shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] transition-all border border-purple-400/30 flex items-center justify-center gap-1.5 appearance-none">
                                        <i className="ph ph-download-simple text-sm"></i> Tải
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Modals */}
            {modalOpen && <AddEditDocModal setModalOpen={setModalOpen} token={token} fetchDocs={fetchDocs} categories={categories} initialData={editingDoc} currentCategory={category} />}
            {previewDoc && <PreviewModal doc={previewDoc} setPreviewDoc={setPreviewDoc} />}
            {chatModalOpen && <ChatModal setChatModalOpen={setChatModalOpen} token={token} user={user} />}
        </div>
    );
}

// ================= MODAL CHAT =================
function ChatModal({ setChatModalOpen, token, user }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = React.useRef(null);

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/chat`);
            setMessages(data);
            setLoading(false);
        } catch (err) { console.error(err); }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            const { data } = await axios.post(`${API_URL}/chat`, { text: newMessage }, { headers: { Authorization: `Bearer ${token}` } });
            setMessages([...messages, data]);
            setNewMessage('');
        } catch (err) {
            if (err.response?.status === 403) alert(err.response.data.message);
            else alert('Không thể gửi tin nhắn!');
        }
    };

    const deleteMessage = async (id) => {
        if (!window.confirm('Xóa tin nhắn này?')) return;
        try {
            await axios.delete(`${API_URL}/chat/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setMessages(messages.filter(m => m._id !== id));
        } catch (err) { alert('Không thể xóa tin nhắn!'); }
    };

    const toggleBlock = async (userId, username) => {
        if (!window.confirm(`Bạn có chắc muốn chặn/bỏ chặn người dùng ${username}?`)) return;
        try {
            const { data } = await axios.post(`${API_URL}/users/${userId}/toggle-block`, {}, { headers: { Authorization: `Bearer ${token}` } });
            alert(data.message);
        } catch (err) { alert('Không thể thực hiện thao tác này!'); }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-200 px-4 animate-in">
            <div className="glass border border-white/20 rounded-3xl w-full max-w-lg h-[600px] flex flex-col shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="p-5 flex justify-between items-center border-b border-white/10 bg-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <i className="ph ph-chat-centered-dots text-xl text-white"></i>
                        </div>
                        <div>
                            <h3 className="font-bold text-white leading-none">Chat Cộng Đồng</h3>
                            <p className="text-xs text-indigo-300 mt-1 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Trực tuyến
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setChatModalOpen(false)} className="text-white/50 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl">
                        <i className="ph ph-x text-2xl"></i>
                    </button>
                </div>

                {/* Messages List */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 scroll-smooth">
                    {loading ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="loader small"></div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-white/30">
                            <i className="ph ph-chats-teardrop text-5xl mb-3"></i>
                            <p>Hãy là người đầu tiên trò chuyện!</p>
                        </div>
                    ) : messages.map((m) => (
                        <div key={m._id} className={`flex flex-col group ${m.userId === user.id ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-center gap-2 mb-1 px-1">
                                <span className="text-[10px] font-bold text-indigo-300/80 uppercase tracking-wider cursor-pointer hover:text-indigo-400" onClick={() => user.role === 'admin' && m.userId !== user.id && toggleBlock(m.userId, m.username)} title={user.role === 'admin' ? "Click để Chặn/Bỏ chặn" : ""}>{m.username}</span>
                                <span className="text-[10px] text-white/30">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                {user.role === 'admin' && (
                                    <button onClick={() => deleteMessage(m._id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity ml-1 p-1" title="Xóa tin nhắn">
                                        <i className="ph ph-trash-simple text-sm"></i>
                                    </button>
                                )}
                            </div>
                            <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${m.userId === user.id ? 'bg-linear-to-r from-indigo-500 to-purple-600 text-white rounded-tr-none' : 'bg-white/10 text-white border border-white/5 rounded-tl-none'}`}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Input Area */}
                <form onSubmit={sendMessage} className="p-4 bg-black/20 border-t border-white/10 flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Nhập tin nhắn..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all placeholder:text-white/30"
                    />
                    <button type="submit" className="w-12 h-12 bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20 btn-ripple shrink-0 transition-all">
                        <i className="ph ph-paper-plane-right text-xl"></i>
                    </button>
                </form>
            </div>
        </div>
    );
}

// ================= MODAL XEM TRƯỚC =================
function PreviewModal({ doc, setPreviewDoc }) {
    if (!doc) return null;
    const isImage = doc.fileUrl?.match(/\.(jpeg|jpg|gif|png)$/i);
    const isPdf = doc.fileUrl?.match(/\.(pdf)$/i);
    const isPreviewable = isImage || isPdf;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[150] p-4 md:p-10 animate-in">
            <div className="glass border border-white/20 rounded-3xl w-full h-full max-w-6xl flex flex-col shadow-2xl relative overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-white/10 bg-black/20">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 line-clamp-1">
                        <i className="ph ph-eye text-purple-400"></i> Xem trước: {doc.title}
                    </h3>
                    <div className="flex items-center gap-4">
                        {doc.fileUrl && (
                            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] border border-purple-400/30">
                                <i className="ph ph-external-link"></i> Mở tab mới
                            </a>
                        )}
                        <button onClick={() => setPreviewDoc(null)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-xl">
                            <i className="ph ph-x text-xl"></i>
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-black/40 overflow-hidden relative flex items-center justify-center p-4">
                    {!doc.fileUrl ? (
                        <div className="text-center text-white/50">
                            <i className="ph ph-file-dashed text-6xl mb-4 text-white/20"></i>
                            <p className="text-lg">Tài liệu này chưa có file đính kèm.</p>
                        </div>
                    ) : isPreviewable ? (
                        isImage ? (
                            <img src={doc.fileUrl} alt={doc.title} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
                        ) : (
                            <iframe src={doc.fileUrl} title={doc.title} className="w-full h-full rounded-lg bg-white" />
                        )
                    ) : (
                        <div className="text-center text-white/50 max-w-md">
                            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-2xl flex items-center justify-center mb-6 border border-white/10 shadow-lg">
                                <i className="ph ph-file-archive text-5xl text-purple-400"></i>
                            </div>
                            <h4 className="text-xl font-semibold text-white mb-2">Không hỗ trợ xem trước</h4>
                            <p className="mb-8 font-light text-sm">Định dạng file không được hỗ trợ để mở trực tiếp. Vui lòng tải về máy để xem tài liệu này (word, excel, rar, zip...).</p>
                            <button onClick={() => {
                                const a = document.createElement('a');
                                a.href = doc.fileUrl;
                                a.download = doc.title;
                                a.target = '_blank';
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                            }} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold shadow-[0_0_15px_rgba(139,92,246,0.5)] transition-all inline-flex items-center gap-2 btn-ripple border border-purple-400/30">
                                <i className="ph ph-download-simple"></i> Tải về ngay
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ================= MODAL THÊM / SỬA =================
function AddEditDocModal({ setModalOpen, token, fetchDocs, categories, initialData, currentCategory }) {
    const [data, setData] = useState(initialData || { title: '', description: '', category: currentCategory });
    const [file, setFile] = useState(null);
    const isEditing = !!initialData;

    const submit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('title', data.title);
            formData.append('description', data.description);
            formData.append('category', data.category);
            if (file) formData.append('file', file);

            if (isEditing) {
                await axios.put(`${API_URL}/docs/${initialData._id}`, formData, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await axios.post(`${API_URL}/docs`, formData, { headers: { Authorization: `Bearer ${token}` } });
            }
            fetchDocs();
            setModalOpen(false);
        } catch (err) {
            alert("Lỗi: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] px-4 animate-in">
            <form onSubmit={submit} className="glass border border-white/20 p-8 rounded-3xl w-full max-w-md shadow-2xl relative text-slate-100">

                <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200 flex items-center gap-2">
                        <i className={`ph ${isEditing ? 'ph-pencil-simple' : 'ph-file-plus'} text-purple-400`}></i>
                        {isEditing ? 'Sửa Tài Liệu' : 'Thêm Tài Liệu'}
                    </h3>
                    <button type="button" onClick={() => setModalOpen(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 rounded-lg p-1.5 rounded-lg">
                        <i className="ph ph-x text-xl"></i>
                    </button>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="relative group">
                        <i className="ph ph-text-t absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-purple-400 transition-colors"></i>
                        <input className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all placeholder:text-white/30"
                            placeholder="Tên tài liệu" required value={data.title} onChange={e => setData({ ...data, title: e.target.value })} />
                    </div>

                    <div className="relative group">
                        <i className="ph ph-notebook absolute left-4 top-4 text-white/40 group-focus-within:text-purple-400 transition-colors"></i>
                        <textarea className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white min-h-[100px] outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all placeholder:text-white/30"
                            placeholder="Mô tả chi tiết" required value={data.description} onChange={e => setData({ ...data, description: e.target.value })} />
                    </div>

                    <div className="relative group">
                        <i className="ph ph-list absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-purple-400 transition-colors pointer-events-none"></i>
                        <select className="w-full bg-black/20 border border-white/10 px-4 py-3 pl-11 rounded-xl text-white outline-none focus:border-purple-500/50 focus:bg-black/40 transition-all appearance-none [&>option]:bg-slate-800"
                            value={data.category} onChange={e => setData({ ...data, category: e.target.value })}>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <i className="ph ph-caret-down absolute right-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"></i>
                    </div>

                    <div className="relative group">
                        <div className="w-full bg-black/20 border border-white/10 px-4 py-3 rounded-xl text-white outline-none focus-within:border-purple-500/50 focus-within:bg-black/40 transition-all flex items-center justify-between">
                            <span className="text-white/30 text-sm truncate mr-2 flex-1">{file ? file.name : (isEditing && initialData.fileUrl ? 'Giữ nguyên file cũ (đã up)' : 'Chưa có file nào')}</span>
                            <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-4 py-2 flex items-center gap-2 rounded-lg text-sm transition-colors text-white whitespace-nowrap btn-ripple shadow-inner">
                                <i className="ph ph-upload-simple"></i>
                                <span className="font-semibold text-white/90">Tải lên file</span>
                                <input type="file" className="hidden" onChange={e => setFile(e.target.files[0])} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.png,.jpg,.jpeg" />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl transition cursor-pointer font-medium btn-ripple">Hủy Bỏ</button>
                    <button type="submit" className="flex-1 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-semibold rounded-xl btn-ripple shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] border border-purple-400/30">{isEditing ? 'Cập Nhật' : 'Lưu File'}</button>
                </div>
            </form>
        </div>
    );
}
