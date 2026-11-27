
        import { useState, useEffect, useRef, useMemo } from 'react';

        // --- GITHUB CONFIGURATION ---
        const GITHUB_USER = "DrPeppere"; 
        const GITHUB_REPO = "flashcard-databank";
        // Library files live in the databank's public/ folder (catalog.json, decks/, images/)
        const GITHUB_BASE = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/main/public/`;

        // Card images: full URLs (http/https/data) are used as-is, other paths are relative to the databank
        const resolveImg = (path) => {
            if (!path) return '';
            return /^(https?:|data:)/i.test(path) ? path : GITHUB_BASE + path.replace(/^\/+/, '');
        };

        // --- SVGs / Icons ---
        const Icon = ({ children, size = 24, fill = "none", stroke = "currentColor", className = "" }) => (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
                {children}
            </svg>
        );

        const ChevronLeft = ({size}) => <Icon size={size}><polyline points="15 18 9 12 15 6"></polyline></Icon>;
        const ChevronRight = ({size, className}) => <Icon size={size} className={className}><polyline points="9 18 15 12 9 6"></polyline></Icon>;
        const RotateCcw = ({size}) => <Icon size={size}><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></Icon>;
        const Settings = ({size}) => <Icon size={size}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></Icon>;
        const AlertCircle = ({size, className}) => <Icon size={size} className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></Icon>;
        const Upload = ({size, className}) => <Icon size={size} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></Icon>;
        const FileCode = ({size}) => <Icon size={size}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><polyline points="10 13 8 15 10 17"></polyline><polyline points="14 13 16 15 14 17"></polyline></Icon>;
        const MenuIcon = ({size}) => <Icon size={size}><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></Icon>;
        const X = ({size}) => <Icon size={size}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></Icon>;
        const Star = ({size, fill, className}) => <Icon size={size} fill={fill} className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></Icon>;
        const FolderPlus = ({size}) => <Icon size={size}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></Icon>;
        const Folder = ({size, className}) => <Icon size={size} className={className}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></Icon>;
        const GripVertical = ({size}) => <Icon size={size}><circle cx="9" cy="12" r="1"></circle><circle cx="9" cy="5" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="15" cy="19" r="1"></circle></Icon>;
        const CheckCircle = ({size, className}) => <Icon size={size} className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></Icon>;
        const Trash2 = ({size, className}) => <Icon size={size} className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></Icon>;
        const BookOpen = ({size, className}) => <Icon size={size} className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></Icon>;
        const Clock = ({size, className}) => <Icon size={size} className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></Icon>;
        const Edit2 = ({size, className}) => <Icon size={size} className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></Icon>;
        const Home = ({size, className}) => <Icon size={size} className={className}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></Icon>;
        const Sun = ({size, className}) => <Icon size={size} className={className}><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></Icon>;
        const Moon = ({size, className}) => <Icon size={size} className={className}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></Icon>;
        const Smartphone = ({size, className}) => <Icon size={size} className={className}><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></Icon>;
        const Monitor = ({size, className}) => <Icon size={size} className={className}><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></Icon>;
        const Plus = ({size, className}) => <Icon size={size} className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></Icon>;
        const RefreshCw = ({size, className}) => <Icon size={size} className={className}><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></Icon>;
        const Download = ({size, className}) => <Icon size={size} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></Icon>;
        const Layers = ({size, className}) => <Icon size={size} className={className}><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></Icon>;
        const Copy = ({size, className}) => <Icon size={size} className={className}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></Icon>;

        // --- Main App Component ---
        function App() {
            const [view, setView] = useState('setup'); // 'setup' or 'study'
            
            // App Theme
            const [theme, setTheme] = useState(() => {
                return localStorage.getItem('flashcard_theme') || 'dark';
            });
            // Keybinds
            const [keybinds, setKeybinds] = useState(() => {
                const saved = localStorage.getItem('flashcard_keybinds');
                return saved ? JSON.parse(saved) : { next: 'ArrowRight', prev: 'ArrowLeft', flip: ' ', up: 'ArrowUp', down: 'ArrowDown' };
            });
            const [listeningAction, setListeningAction] = useState(null);
            const [copied, setCopied] = useState(false);

            const [showSettingsModal, setShowSettingsModal] = useState(false);
            const [showCreateDeckModal, setShowCreateDeckModal] = useState(false);
            const [newDeckDetails, setNewDeckDetails] = useState({ name: '', subj: '', doc: '' });

            // Combine Deck State
            const [showCombineModal, setShowCombineModal] = useState(false);
            const [decksToCombine, setDecksToCombine] = useState([]); // Array of deck IDs to merge
            const [combineDeckName, setCombineDeckName] = useState('');
            const combineDragItem = useRef(null);
            const combineDragOverItem = useRef(null);

            // Rename Deck State
            const [editingDeckId, setEditingDeckId] = useState(null);
            const [editDeckName, setEditDeckName] = useState('');

            // Library State (GitHub Database)
            const [libraryDecks, setLibraryDecks] = useState([]);
            const [expandedLibraryFolder, setExpandedLibraryFolder] = useState(null);
            const [isLibraryLoading, setIsLibraryLoading] = useState(false);
            const [libraryError, setLibraryError] = useState('');
            const [isInstalling, setIsInstalling] = useState(null);

            // Load saved decks from localStorage on initialization
            const [savedDecks, setSavedDecks] = useState(() => {
                const saved = localStorage.getItem('flashcard_decks');
                return saved ? JSON.parse(saved) : [];
            });
            const [currentDeckId, setCurrentDeckId] = useState(null);

            const [allCards, setAllCards] = useState([]);
            // Manage folders (Favorites is just the default folder)
            const [folders, setFolders] = useState([]); 
            const [mastered, setMastered] = useState([]); // Array of mastered card IDs
            const [filter, setFilter] = useState('all'); // 'all', 'mastered', or folder id
            const [isSidebarOpen, setIsSidebarOpen] = useState(false);
            const [subjectLabel, setSubjectLabel] = useState('PHYS');
            const [docLabel, setDocLabel] = useState('CH10_12_SG');
            
            const [currentIndex, setCurrentIndex] = useState(0);
            const [isFlipped, setIsFlipped] = useState(false);
            const [slideDirection, setSlideDirection] = useState('next'); // 'next', 'prev', or 'none'
            const [error, setError] = useState('');
            const [isDragging, setIsDragging] = useState(false);
            
            const [editingCard, setEditingCard] = useState(null); // Holds the card currently being edited
            const [showFolderModal, setShowFolderModal] = useState(false); // Controls the "Manage folders" modal
            const [savingCardId, setSavingCardId] = useState(null); // Controls the "Save to folder" modal for a specific card
            const [newFolderName, setNewFolderName] = useState('');
            const [reviewItems, setReviewItems] = useState([]); // Queue for "Try Again" functionality

            // Drag Over Target ID for Header Tabs
            const [dragOverFolderId, setDragOverFolderId] = useState(null);

            // Drag and drop sorting refs
            const dragItem = useRef(null);
            const dragOverItem = useRef(null);

            // Sync theme to document class
            useEffect(() => {
                if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                } else {
                    document.documentElement.classList.remove('dark');
                }
                localStorage.setItem('flashcard_theme', theme);
            }, [theme]);

            // Sync keybinds to localStorage
            useEffect(() => {
                localStorage.setItem('flashcard_keybinds', JSON.stringify(keybinds));
            }, [keybinds]);

            // Global Keybind Listener for rebinding
            useEffect(() => {
                if (!listeningAction) return;
                const handleListen = (e) => {
                    e.preventDefault();
                    setKeybinds(prev => ({ ...prev, [listeningAction]: e.key }));
                    setListeningAction(null);
                };
                window.addEventListener('keydown', handleListen);
                return () => window.removeEventListener('keydown', handleListen);
            }, [listeningAction]);

            // Fetch Library from GitHub on mount
            useEffect(() => {
                fetchLibrary();
            }, []);

            // Clear transient review queue when switching decks or folders
            useEffect(() => {
                setReviewItems([]);
            }, [filter, currentDeckId]);

            // Auto-save progress and card data to localStorage whenever it changes
            useEffect(() => {
                if (currentDeckId) { // Only require currentDeckId, allCards can be empty!
                    setSavedDecks(prevDecks => {
                        const updatedDecks = prevDecks.map(deck => {
                            if (deck.id === currentDeckId) {
                                return { 
                                    ...deck, 
                                    currentIndex, 
                                    folders,
                                    mastered,
                                    cards: allCards, // Save any edits to the cards
                                    lastAccessed: Date.now()
                                };
                            }
                            return deck;
                        });
                        localStorage.setItem('flashcard_decks', JSON.stringify(updatedDecks));
                        return updatedDecks;
                    });
                }
            }, [currentIndex, folders, mastered, currentDeckId, allCards]);

            // Determine active cards based on current filter state and review queue
            const activeCards = useMemo(() => {
                if (filter === 'mastered') {
                    return allCards.filter(c => mastered.includes(c.id));
                }
                
                let base = allCards;
                if (filter !== 'all' && filter !== 'mastered') {
                    const folder = folders.find(f => f.id === filter);
                    if (folder) {
                        // Return cards matching folder order
                        base = folder.cards
                            .map(id => allCards.find(c => c.id === id))
                            .filter(Boolean); // Clean out any invalid mappings
                    }
                }
                
                // Default view handling: remove mastered cards from base
                base = base.filter(c => !mastered.includes(c.id));

                // Dynamically splice in "Try Again" review items based on their designated target indices
                let merged = [...base];
                reviewItems.forEach(item => {
                    const activeId = item.card.originalId || item.card.id;
                    // If the user has permanently mastered the card, it shouldn't show up in the review queue
                    if (!mastered.includes(activeId)) {
                        const idx = Math.min(item.insertAt, merged.length);
                        merged.splice(idx, 0, item.card);
                    }
                });

                return merged;
            }, [allCards, mastered, filter, folders, reviewItems]);

            // Clamp currentIndex if the activeCards list shrinks
            useEffect(() => {
                if (activeCards.length > 0 && currentIndex >= activeCards.length) {
                    setCurrentIndex(activeCards.length - 1);
                }
            }, [activeCards.length, currentIndex]);

            // Refs to scroll the visible card face content with ArrowUp/Down
            const frontScrollRef = useRef(null);
            const backScrollRef = useRef(null);
            // Keep a ref to isFlipped so the keyboard handler always has the current value
            const isFlippedRef = useRef(isFlipped);
            useEffect(() => { isFlippedRef.current = isFlipped; }, [isFlipped]);

            // Keyboard navigation
            useEffect(() => {
                const handleKeyDown = (e) => {
                    // Disable keyboard nav if we aren't studying or if we are actively typing in an edit/folder modal
                    if (view !== 'study' || editingCard || showSettingsModal || showFolderModal || savingCardId || showCreateDeckModal || showCombineModal || editingDeckId || listeningAction) return; 
                    
                    if (e.key === keybinds.next) {
                        handleNext();
                    } else if (e.key === keybinds.prev) {
                        handlePrev();
                    } else if (e.key === keybinds.flip) {
                        e.preventDefault();
                        setIsFlipped((prev) => !prev);
                    } else if (e.key === keybinds.up) {
                        e.preventDefault();
                        const ref = isFlippedRef.current ? backScrollRef.current : frontScrollRef.current;
                        if (ref) ref.scrollBy({ top: -100, behavior: 'smooth' });
                    } else if (e.key === keybinds.down) {
                        e.preventDefault();
                        const ref = isFlippedRef.current ? backScrollRef.current : frontScrollRef.current;
                        if (ref) ref.scrollBy({ top: 100, behavior: 'smooth' });
                    }
                };

                window.addEventListener('keydown', handleKeyDown);
                return () => window.removeEventListener('keydown', handleKeyDown);
            }, [view, currentIndex, activeCards.length, editingCard, showSettingsModal, showFolderModal, savingCardId, showCreateDeckModal, showCombineModal, editingDeckId, keybinds, listeningAction]);

            // File Upload Handlers
            const handleDragOver = (e) => {
                e.preventDefault();
                setIsDragging(true);
            };

            const handleDragLeave = (e) => {
                e.preventDefault();
                setIsDragging(false);
            };

            const handleDrop = (e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) processFile(file);
            };

            const handleFileInput = (e) => {
                const file = e.target.files[0];
                if (file) processFile(file);
            };

            // Safely fetch library explicitly from GitHub Base
            const fetchLibrary = async () => {
                if (GITHUB_USER === "YOUR_USERNAME") return; 
                setIsLibraryLoading(true);
                setLibraryError('');
                setExpandedLibraryFolder(null); // Reset folder view on refresh
                try {
                    // We bypass relative paths completely to prevent Blob/Local fetch errors
                    const response = await fetch(GITHUB_BASE + 'catalog.json');
                    if (!response.ok) {
                         throw new Error("Could not find catalog.json in your repo.");
                    }
                    const catalog = await response.json();
                    setLibraryDecks(catalog);
                } catch (err) {
                    console.error(err);
                    setLibraryError("Couldn't connect to GitHub library.");
                } finally {
                    setIsLibraryLoading(false);
                }
            };

            const installLibraryDeck = async (libraryDeck) => {
                setIsInstalling(libraryDeck.file);
                try {
                    // Fetch exclusively from the Github repo
                    const response = await fetch(GITHUB_BASE + libraryDeck.file);
                    if (!response.ok) throw new Error("File not found");
                    const rawCards = await response.json();
                    
                    const formattedCards = rawCards.map((c, i) => ({
                        id: `card_${Date.now()}_${Math.random().toString(36).substring(2,7)}_${i}`,
                        subj: libraryDeck.subject || "SUBJ",
                        doc: libraryDeck.doc || "DOC",
                        sec: c.sec || '',
                        q: c.q || '',
                        a: c.a || '',
                        ...(c.img ? { img: resolveImg(c.img) } : {})
                    }));

                    const newDeck = {
                        id: 'deck_' + Date.now(),
                        name: libraryDeck.name,
                        subjectLabel: libraryDeck.subject || "SUBJ",
                        docLabel: libraryDeck.doc || "DOC",
                        cards: formattedCards,
                        folders: [{ id: 'favorites', name: 'Favorites', cards: [] }],
                        mastered: [],
                        currentIndex: 0,
                        lastAccessed: Date.now()
                    };

                    setSavedDecks(prev => {
                        const updated = [newDeck, ...prev];
                        localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                        return updated;
                    });
                    
                    // Stay on dashboard visually
                } catch (err) {
                    alert("Failed to install deck: " + err.message);
                } finally {
                    setIsInstalling(null);
                }
            };

            const loadDeck = (deck) => {
                setAllCards(deck.cards);
                setSubjectLabel(deck.subjectLabel);
                setDocLabel(deck.docLabel);
                
                // Backwards compatibility migration for old decks
                const loadedFolders = deck.folders || (
                    deck.favorites ? [{ id: 'favorites', name: 'Favorites', cards: deck.favorites }] : [{ id: 'favorites', name: 'Favorites', cards: [] }]
                );
                
                setFolders(loadedFolders);
                setMastered(deck.mastered || []);
                setCurrentIndex(deck.currentIndex || 0);
                setCurrentDeckId(deck.id);
                setFilter('all');
                setSlideDirection('next');
                setView('study');
                
                // Update last accessed immediately
                setSavedDecks(prev => {
                    const updated = prev.map(d => d.id === deck.id ? { ...d, lastAccessed: Date.now() } : d);
                    localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                    return updated;
                });
            };

            // Export logic converting to raw JSON
            const handleExportDeck = (deck, e) => {
                e.stopPropagation();
                
                const cardsJSON = deck.cards.map((c, i) => ({
                    id: i + 1, // Reset integers for neatness when exported
                    subj: c.subj || deck.subjectLabel || "SUBJ",
                    doc: c.doc || deck.docLabel || "DOC",
                    sec: c.sec || '',
                    q: c.q || '',
                    a: c.a || '',
                    ...(c.img ? { img: c.img } : {})
                }));

                const jsonContent = JSON.stringify(cardsJSON, null, 4);

                const blob = new Blob([jsonContent], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${deck.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            };

            const startEditingDeck = (deck, e) => {
                e.stopPropagation();
                setEditingDeckId(deck.id);
                setEditDeckName(deck.name);
            };

            const saveDeckName = (e) => {
                e.stopPropagation();
                if (editDeckName.trim()) {
                    setSavedDecks(prev => {
                        const updated = prev.map(d => d.id === editingDeckId ? { ...d, name: editDeckName.trim() } : d);
                        localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                        return updated;
                    });
                }
                setEditingDeckId(null);
            };

            const handleCombineSort = () => {
                if (combineDragItem.current === null || combineDragOverItem.current === null) return;
                if (combineDragItem.current === combineDragOverItem.current) return;

                const newOrder = [...decksToCombine];
                const draggedItem = newOrder.splice(combineDragItem.current, 1)[0];
                newOrder.splice(combineDragOverItem.current, 0, draggedItem);
                
                setDecksToCombine(newOrder);
                combineDragItem.current = null;
                combineDragOverItem.current = null;
            };

            const handleCombineSubmit = () => {
                if (!combineDeckName.trim() || decksToCombine.length < 2) return;
                
                let combinedCards = [];
                decksToCombine.forEach(deckId => {
                    const deck = savedDecks.find(d => d.id === deckId);
                    if (deck && deck.cards) {
                        // Re-mint IDs to avoid duplicate ID conflicts
                        const freshCards = deck.cards.map((c, i) => ({
                            ...c,
                            id: `card_${Date.now()}_${Math.random().toString(36).substring(2,9)}_${i}`
                        }));
                        combinedCards = [...combinedCards, ...freshCards];
                    }
                });

                const newDeck = {
                    id: 'deck_' + Date.now(),
                    name: combineDeckName.trim(),
                    subjectLabel: savedDecks.find(d => d.id === decksToCombine[0])?.subjectLabel || 'MIXED',
                    docLabel: savedDecks.find(d => d.id === decksToCombine[0])?.docLabel || 'COMBINED',
                    cards: combinedCards,
                    folders: [{ id: 'favorites', name: 'Favorites', cards: [] }],
                    mastered: [],
                    currentIndex: 0,
                    lastAccessed: Date.now()
                };

                setSavedDecks(prev => {
                    const updated = [newDeck, ...prev];
                    localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                    return updated;
                });

                setShowCombineModal(false);
                setDecksToCombine([]);
                setCombineDeckName('');
                // Stays on dashboard
            };

            const handleCreateDeck = () => {
                if (!newDeckDetails.name.trim()) return;
                
                const newDeck = {
                    id: 'deck_' + Date.now(),
                    name: newDeckDetails.name.trim(),
                    subjectLabel: newDeckDetails.subj.trim() || 'SUBJ',
                    docLabel: newDeckDetails.doc.trim() || 'DOC',
                    cards: [],
                    folders: [{ id: 'favorites', name: 'Favorites', cards: [] }],
                    mastered: [],
                    currentIndex: 0,
                    lastAccessed: Date.now()
                };

                setSavedDecks(prev => {
                    const updated = [newDeck, ...prev];
                    localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                    return updated;
                });

                setShowCreateDeckModal(false);
                setNewDeckDetails({ name: '', subj: '', doc: '' });
                // Stays on dashboard
            };

            const deleteDeck = (id, e) => {
                e.stopPropagation(); // Prevent loading the deck when clicking delete
                if (window.confirm("Are you sure you want to delete this saved deck?")) {
                    setSavedDecks(prev => {
                        const newDecks = prev.filter(d => d.id !== id);
                        localStorage.setItem('flashcard_decks', JSON.stringify(newDecks));
                        return newDecks;
                    });
                    if (currentDeckId === id) {
                        setAllCards([]);
                        setCurrentDeckId(null);
                    }
                }
            };

            const processFile = (file) => {
                setError('');
                
                if (!file.name.toLowerCase().endsWith('.json')) {
                    setError('Please upload a valid .json file.');
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                const content = e.target.result;
                try {
                    const parsedCardsRaw = JSON.parse(content);
                    
                    // Add fallback to check if it's a full deck object instead of just an array
                    const cardsArray = Array.isArray(parsedCardsRaw) ? parsedCardsRaw : (parsedCardsRaw.cards || []);
                    
                    if (!Array.isArray(cardsArray) || cardsArray.length === 0) {
                        throw new Error("The JSON does not contain a valid array of flashcards.");
                    }

                    // Filter out any legacy "END" dummy cards just in case
                    const validCards = cardsArray.filter(c => c.id !== "END" && c.q !== "END");
                    
                    if (validCards.length === 0) {
                         throw new Error("No valid flashcards found in the file.");
                    }

                    // Overwrite the integer id with a unique string for the app's internal logic
                    const parsedCardsWithIds = validCards.map((c, i) => ({ 
                        ...c, 
                        id: `card_${Date.now()}_${i}` 
                    }));

                    // Extract the labels from the very first valid card
                    const newSubjectLabel = validCards[0].subj || 'SUBJ';
                    const newDocLabel = validCards[0].doc || 'DOC';
                    
                    // Use a name from the JSON if it was exported as an object, otherwise default to file name
                    const deckName = (parsedCardsRaw.name && !Array.isArray(parsedCardsRaw)) ? 
                                     parsedCardsRaw.name : 
                                     (newDocLabel !== 'DOC' ? newDocLabel : file.name.replace('.json', ''));

                    const newDeck = {
                        id: 'deck_' + Date.now(),
                        name: deckName,
                        subjectLabel: newSubjectLabel,
                        docLabel: newDocLabel,
                        cards: parsedCardsWithIds,
                        folders: [{ id: 'favorites', name: 'Favorites', cards: [] }], // Default folder config
                        mastered: [],
                        currentIndex: 0,
                        lastAccessed: Date.now()
                    };

                    setSavedDecks(prev => {
                        const updated = [newDeck, ...prev];
                        localStorage.setItem('flashcard_decks', JSON.stringify(updated));
                        return updated;
                    });

                    // Stays on dashboard

                } catch (err) {
                    setError(err.message || 'Failed to parse the JSON file. Ensure it is formatted correctly.');
                    console.error(err);
                }
                };
                reader.onerror = () => setError('Failed to read the file.');
                reader.readAsText(file);
            };

            const handleNext = () => {
                if (currentIndex < activeCards.length - 1) {
                    setSlideDirection('next');
                    setIsFlipped(false);
                    setCurrentIndex((prev) => prev + 1); // Trigger instantaneously
                }
            };

            const handlePrev = () => {
                if (currentIndex > 0) {
                    setSlideDirection('prev');
                    setIsFlipped(false);
                    setCurrentIndex((prev) => prev - 1); // Trigger instantaneously
                }
            };

            const toggleMastered = (id, e) => {
                e.stopPropagation();
                setMastered(prev => {
                    if (prev.includes(id)) {
                        return prev.filter(m => m !== id);
                    }
                    return [...prev, id];
                });
                
                // If we mark it mastered in 'all' or 'folder' view, the card vanishes from active list
                if (filter !== 'mastered') {
                    setSlideDirection('none'); // avoid janky sliding if card gets wiped
                    setIsFlipped(false);
                    if (currentIndex === activeCards.length - 1 && currentIndex > 0) {
                        setCurrentIndex(currentIndex - 1);
                    }
                }
            };
            
            const handleTryAgain = (e) => {
                e.stopPropagation();
                // Ensure we handle currentCard correctly even if it's already a review card
                const baseCardId = activeCards[currentIndex]?.originalId || activeCards[currentIndex]?.id;
                
                setReviewItems(prev => {
                    const newItems = [...prev, {
                        card: { 
                            ...activeCards[currentIndex], 
                            isReview: true, 
                            originalId: baseCardId, 
                            id: `review_${Date.now()}_${Math.random().toString(36).substring(2, 9)}` 
                        },
                        insertAt: currentIndex + 6 // Appears exactly 5 cards from current
                    }];
                    return newItems.sort((a, b) => a.insertAt - b.insertAt);
                });
                
                // Instantly advance since hitting Try Again acts as acknowledging the card
                setSlideDirection('next');
                setIsFlipped(false);
                setCurrentIndex(prev => prev + 1);
            };

            // Drag and Drop Sort within Sidebar
            const handleSort = () => {
                if (dragItem.current === null || dragOverItem.current === null) return;
                if (dragItem.current === dragOverItem.current) return;
                if (filter === 'mastered') return; // Changed to allow sorting in 'all' view

                const draggedCard = activeCards[dragItem.current];
                const dragOverCard = activeCards[dragOverItem.current];
                
                // Cannot permanently sort temporary review clones
                if (draggedCard.isReview || dragOverCard.isReview) {
                    dragItem.current = null;
                    dragOverItem.current = null;
                    return;
                }

                if (filter === 'all') {
                    setAllCards(prev => {
                        const newAll = [...prev];
                        const draggedIdx = newAll.findIndex(c => c.id === draggedCard.id);
                        const dragOverIdx = newAll.findIndex(c => c.id === dragOverCard.id);

                        if (draggedIdx !== -1 && dragOverIdx !== -1) {
                            newAll.splice(draggedIdx, 1);
                            newAll.splice(dragOverIdx, 0, draggedCard);
                        }
                        return newAll;
                    });
                } else {
                    const folderIndex = folders.findIndex(f => f.id === filter);
                    if (folderIndex === -1) return;

                    const newFolders = [...folders];
                    const folderCards = [...newFolders[folderIndex].cards];

                    const draggedIdxInFolder = folderCards.indexOf(draggedCard.id);
                    const dragOverIdxInFolder = folderCards.indexOf(dragOverCard.id);

                    folderCards.splice(draggedIdxInFolder, 1);
                    folderCards.splice(dragOverIdxInFolder, 0, draggedCard.id);

                    newFolders[folderIndex].cards = folderCards;
                    setFolders(newFolders);
                }

                // Re-calculate focus index to keep current card in view
                let newActiveCards = [...activeCards];
                newActiveCards.splice(dragItem.current, 1);
                newActiveCards.splice(dragOverItem.current, 0, draggedCard);
                const currentCardId = activeCards[currentIndex]?.id;
                const newIndex = newActiveCards.findIndex(c => c.id === currentCardId);
                if (newIndex !== -1) {
                    setCurrentIndex(newIndex);
                }

                dragItem.current = null;
                dragOverItem.current = null;
            };

            // Folder Management Actions
            const toggleCardInFolder = (folderId, cardId) => {
                setFolders(prev => prev.map(f => {
                    if (f.id === folderId) {
                        const hasCard = f.cards.includes(cardId);
                        return { ...f, cards: hasCard ? f.cards.filter(id => id !== cardId) : [...f.cards, cardId] };
                    }
                    return f;
                }));
            };
            
            // Specifically for dropping cards into folders
            const addCardToFolder = (folderId, cardId) => {
                setFolders(prev => prev.map(f => {
                    if (f.id === folderId) {
                        if (f.cards.includes(cardId)) return f;
                        return { ...f, cards: [...f.cards, cardId] };
                    }
                    return f;
                }));
            };

            const createFolderAndSave = (cardIdToSave) => {
                if (!newFolderName.trim()) return;
                const newFolderId = 'folder_' + Date.now();
                const newFolder = { id: newFolderId, name: newFolderName.trim(), cards: cardIdToSave ? [cardIdToSave] : [] };
                setFolders(prev => [...prev, newFolder]);
                setNewFolderName('');
            };

            const deleteFolder = (id) => {
                if (window.confirm("Delete this folder?")) {
                    setFolders(folders.filter(f => f.id !== id));
                    if (filter === id) {
                        setFilter('all');
                        setCurrentIndex(0);
                    }
                }
            };

            const handleAddCard = () => {
                setEditingCard({
                    id: `card_${Date.now()}_new`,
                    subj: subjectLabel,
                    doc: docLabel,
                    sec: '',
                    q: '',
                    a: '',
                    isNew: true
                });
            };

            const saveEditedCard = () => {
                // If they try to save a completely blank card, just cancel
                if (!editingCard.q.trim() && !editingCard.a.trim()) {
                    setEditingCard(null);
                    return;
                }

                if (editingCard.isNew) {
                    const { isNew, ...newCard } = editingCard;
                    
                    const currentActiveCard = activeCards[currentIndex];
                    const currentCardId = currentActiveCard?.originalId || currentActiveCard?.id;
                    
                    // Insert into allCards directly after the currently viewed card
                    setAllCards(prev => {
                        const next = [...prev];
                        let insertIndex = next.length;
                        if (currentCardId) {
                            const idx = next.findIndex(c => c.id === currentCardId);
                            if (idx !== -1) insertIndex = idx + 1;
                        }
                        next.splice(insertIndex, 0, newCard);
                        return next;
                    });

                    // If currently studying a specific folder, insert it into that folder's order too
                    if (filter !== 'all' && filter !== 'mastered') {
                        setFolders(prev => {
                            const newFolders = [...prev];
                            const folderIdx = newFolders.findIndex(f => f.id === filter);
                            if (folderIdx !== -1) {
                                const folderCards = [...newFolders[folderIdx].cards];
                                let insertIdx = folderCards.length;
                                if (currentCardId) {
                                    const idxInFolder = folderCards.indexOf(currentCardId);
                                    if (idxInFolder !== -1) insertIdx = idxInFolder + 1;
                                }
                                folderCards.splice(insertIdx, 0, newCard.id);
                                newFolders[folderIdx].cards = folderCards;
                            }
                            return newFolders;
                        });
                    }

                    // Advance the view to immediately show the newly added card
                    if (filter !== 'mastered') {
                        setSlideDirection('next');
                        setIsFlipped(false);
                        setCurrentIndex(prev => activeCards.length === 0 ? 0 : prev + 1);
                    }
                } else {
                    setAllCards(prev => prev.map(c => c.id === editingCard.id ? editingCard : c));
                }
                setEditingCard(null);
            };

            // Swipe tracking refs
            const touchStartX = useRef(null);
            const touchStartY = useRef(null);
            const isSwiping = useRef(false);

            const onTouchStart = (e) => {
                touchStartX.current = e.touches[0].clientX;
                touchStartY.current = e.touches[0].clientY;
                isSwiping.current = false;
            };

            const onTouchMove = (e) => {
                if (!touchStartX.current || !touchStartY.current) return;
                
                const diffX = touchStartX.current - e.touches[0].clientX;
                const diffY = touchStartY.current - e.touches[0].clientY;

                if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
                    isSwiping.current = true;
                }
            };

            const onTouchEnd = (e) => {
                if (!touchStartX.current) return;
                
                const touchEndX = e.changedTouches[0].clientX;
                const diffX = touchStartX.current - touchEndX;

                if (Math.abs(diffX) > 50 && isSwiping.current) {
                    if (diffX > 0) handleNext();
                    else handlePrev();
                }

                touchStartX.current = null;
                touchStartY.current = null;
            };

            const handleCardTap = () => {
                if (!isSwiping.current && !editingCard && !showFolderModal && !savingCardId) {
                    setIsFlipped(!isFlipped);
                }
            };

            if (view === 'setup') {
                return (
                <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200 p-6 flex flex-col items-center py-12 font-sans overflow-y-auto transition-colors duration-300">
                    
                    {/* Combine Decks Modal */}
                    {showCombineModal && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => setShowCombineModal(false)}>
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-md p-6 flex flex-col gap-4 shadow-2xl transition-colors duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Merge Decks</h2>
                                    <button onClick={() => setShowCombineModal(false)} className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>

                                <p className="text-sm text-zinc-600 dark:text-zinc-400">Select multiple decks to combine. Drag to reorder them before merging.</p>

                                {/* Selected Decks List (Draggable) */}
                                {decksToCombine.length > 0 && (
                                    <div className="flex flex-col gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700">
                                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Decks to Merge (In Order)</h4>
                                        {decksToCombine.map((deckId, index) => {
                                            const d = savedDecks.find(deck => deck.id === deckId);
                                            return (
                                                <div 
                                                    key={deckId}
                                                    draggable
                                                    onDragStart={() => { combineDragItem.current = index; }}
                                                    onDragEnter={() => { combineDragOverItem.current = index; }}
                                                    onDragEnd={handleCombineSort}
                                                    onDragOver={e => e.preventDefault()}
                                                    className="flex items-center justify-between p-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-600 rounded-lg shadow-sm cursor-grab active:cursor-grabbing"
                                                >
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <GripVertical size={16} className="text-zinc-400 shrink-0" />
                                                        <span className="font-medium text-sm truncate text-zinc-800 dark:text-zinc-200">{d?.name}</span>
                                                    </div>
                                                    <button onClick={() => setDecksToCombine(prev => prev.filter(id => id !== deckId))} className="p-1 text-zinc-400 hover:text-red-500 rounded">
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}

                                {/* Available Decks */}
                                <div className="max-h-40 overflow-y-auto custom-scrollbar flex flex-col gap-1 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2">
                                    {savedDecks.map(deck => (
                                        <label key={deck.id} className="flex items-center gap-3 p-2 rounded hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors">
                                            <input 
                                                type="checkbox" 
                                                checked={decksToCombine.includes(deck.id)} 
                                                onChange={() => setDecksToCombine(prev => prev.includes(deck.id) ? prev.filter(id => id !== deck.id) : [...prev, deck.id])}
                                                className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:accent-zinc-100"
                                            />
                                            <div className="flex flex-col flex-1 overflow-hidden">
                                                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">{deck.name}</span>
                                                <span className="text-xs text-zinc-500">{deck.cards.length} cards</span>
                                            </div>
                                        </label>
                                    ))}
                                </div>

                                <div className="pt-2">
                                    <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">New Combined Deck Name</label>
                                    <input 
                                        type="text" 
                                        value={combineDeckName} 
                                        onChange={e => setCombineDeckName(e.target.value)} 
                                        placeholder="e.g. Master Biology Deck" 
                                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors" 
                                        onKeyDown={e => e.key === 'Enter' && handleCombineSubmit()}
                                    />
                                </div>
                                
                                <button 
                                    onClick={handleCombineSubmit} 
                                    className="mt-2 w-full px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-bold shadow-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={!combineDeckName.trim() || decksToCombine.length < 2}
                                >
                                    Merge Decks
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Create Custom Deck Modal */}
                    {showCreateDeckModal && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => setShowCreateDeckModal(false)}>
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-sm p-6 flex flex-col gap-4 shadow-2xl transition-colors duration-300" onClick={e => e.stopPropagation()}>
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Create New Deck</h2>
                                    <button onClick={() => setShowCreateDeckModal(false)} className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Deck Name</label>
                                    <input 
                                        autoFocus 
                                        type="text" 
                                        value={newDeckDetails.name} 
                                        onChange={e => setNewDeckDetails({...newDeckDetails, name: e.target.value})} 
                                        placeholder="e.g. Biology 101" 
                                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors" 
                                        onKeyDown={e => e.key === 'Enter' && handleCreateDeck()}
                                    />
                                </div>
                                
                                <div className="flex gap-3">
                                    <div className="flex-1">
                                        <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Subject (Top-R)</label>
                                        <input 
                                            type="text" 
                                            value={newDeckDetails.subj} 
                                            onChange={e => setNewDeckDetails({...newDeckDetails, subj: e.target.value})} 
                                            placeholder="e.g. BIOL" 
                                            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors" 
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Doc (Bot-L)</label>
                                        <input 
                                            type="text" 
                                            value={newDeckDetails.doc} 
                                            onChange={e => setNewDeckDetails({...newDeckDetails, doc: e.target.value})} 
                                            placeholder="e.g. CH1" 
                                            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors" 
                                            onKeyDown={e => e.key === 'Enter' && handleCreateDeck()}
                                        />
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={handleCreateDeck} 
                                    className="mt-2 w-full px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-bold shadow-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={!newDeckDetails.name.trim()}
                                >
                                    Create Empty Deck
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Settings Modal */}
                    {showSettingsModal && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => { setShowSettingsModal(false); setListeningAction(null); }}>
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-6 shadow-2xl transition-colors duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">App Settings</h2>
                                    <button onClick={() => { setShowSettingsModal(false); setListeningAction(null); }} className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors">
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors duration-300">
                                    <div>
                                        <h3 className="font-bold text-zinc-900 dark:text-white">Appearance</h3>
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Choose your preferred theme</p>
                                    </div>
                                    <button 
                                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} 
                                        className="px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-sm flex items-center gap-2 font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        {theme === 'dark' ? <><Sun size={18}/> Light Mode</> : <><Moon size={18}/> Dark Mode</>}
                                    </button>
                                </div>
                                
                                <hr className="border-zinc-200 dark:border-zinc-800" />

                                {/* Keybinds Section */}
                                <div>
                                    <h3 className="font-bold text-zinc-900 dark:text-white mb-3">Keybinds</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {[
                                            { id: 'next', label: 'Next Card' },
                                            { id: 'prev', label: 'Previous Card' },
                                            { id: 'flip', label: 'Flip Card' },
                                            { id: 'up', label: 'Scroll Up' },
                                            { id: 'down', label: 'Scroll Down' }
                                        ].map(({ id, label }) => (
                                            <div key={id} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors">
                                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
                                                <button 
                                                    onClick={() => setListeningAction(listeningAction === id ? null : id)}
                                                    className={`min-w-[4rem] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${listeningAction === id ? 'bg-blue-500 border-blue-600 text-white animate-pulse' : 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-600 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
                                                >
                                                    {listeningAction === id ? 'Press key...' : (keybinds[id] === ' ' ? 'Space' : keybinds[id].length === 1 ? keybinds[id].toUpperCase() : keybinds[id])}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-zinc-500 mt-2">Click a button and press any key to rebind.</p>
                                </div>

                                <hr className="border-zinc-200 dark:border-zinc-800" />

                                {/* AI Template Section */}
                                <div>
                                    <h3 className="font-bold text-zinc-900 dark:text-white mb-3">Create with AI</h3>
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">Copy this .JSON template to use with ChatGPT/Claude/Gemini -&gt; Use AI to create and populate template -&gt; paste outputted text into notepad then save as a .json file -&gt; This new file can be inputted into the flashcard app.</p>
                                    <div className="relative">
                                        <pre className="p-4 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-mono text-zinc-800 dark:text-zinc-300 overflow-x-auto custom-scrollbar">
{`{
  "name": "My AI Generated Deck",
  "cards": [
    {
      "subj": "SUBJECT",
      "doc": "CHAPTER",
      "sec": "1.1",
      "q": "Front of card",
      "a": "Back of card"
    }
  ]
}`}
                                        </pre>
                                        <button 
                                            onClick={() => {
                                                const template = `{\n  "name": "My AI Generated Deck",\n  "cards": [\n    {\n      "subj": "SUBJECT",\n      "doc": "CHAPTER",\n      "sec": "1.1",\n      "q": "Front of card",\n      "a": "Back of card"\n    }\n  ]\n}`;
                                                const textArea = document.createElement("textarea");
                                                textArea.value = template;
                                                document.body.appendChild(textArea);
                                                textArea.select();
                                                document.execCommand("copy");
                                                document.body.removeChild(textArea);
                                                setCopied(true);
                                                setTimeout(() => setCopied(false), 2000);
                                            }}
                                            className="absolute top-2 right-2 p-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white shadow-sm transition-colors"
                                            title="Copy Template"
                                        >
                                            {copied ? <CheckCircle size={16} className="text-emerald-500"/> : <Copy size={16}/>}
                                        </button>
                                    </div>
                                </div>

                                <hr className="border-zinc-200 dark:border-zinc-800" />

                                <div>
                                    <h3 className="font-bold text-zinc-900 dark:text-white mb-3">Installation Guide</h3>
                                    
                                    <div className="flex flex-col gap-3">
                                        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 flex gap-4 transition-colors duration-300">
                                            <Monitor className="text-zinc-500 dark:text-zinc-400 shrink-0 mt-1" size={24}/>
                                            <div>
                                                <h4 className="font-bold text-zinc-900 dark:text-zinc-200">Desktop (Chrome/Edge)</h4>
                                                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">Look for the install icon (🖥️ or ➕) in the right side of your browser's URL address bar, or open the browser menu (⋮) and select <strong>"Install page as app"</strong>.</p>
                                            </div>
                                        </div>

                                        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 flex gap-4 transition-colors duration-300">
                                            <Smartphone className="text-zinc-500 dark:text-zinc-400 shrink-0 mt-1" size={24}/>
                                            <div>
                                                <h4 className="font-bold text-zinc-900 dark:text-zinc-200">Mobile Phone</h4>
                                                <ul className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 list-disc pl-4 space-y-1">
                                                    <li><strong>iOS (Safari):</strong> Tap the <span className="inline-block border border-zinc-300 dark:border-zinc-600 rounded px-1 text-xs">Share</span> button at the bottom, then select <strong>"Add to Home Screen"</strong>.</li>
                                                    <li><strong>Android (Chrome):</strong> Tap the menu (⋮) in the top right, then select <strong>"Add to Home screen"</strong>.</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center pt-2">
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">v2.5 Full Edition</p>
                                    <p className="text-[9px] text-zinc-400 mt-1 truncate italic">DB: github.com/{GITHUB_USER}/{GITHUB_REPO}</p>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* Dashboard Header */}
                    <div className="w-full max-w-xl flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Dashboard</h1>
                        <button 
                            onClick={() => setShowSettingsModal(true)} 
                            className="p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors shadow-sm" 
                            title="App Settings"
                        >
                            <Settings size={22} />
                        </button>
                    </div>
                    
                    {/* Saved Decks Section */}
                    {savedDecks.length > 0 && (
                        <div className="w-full max-w-xl mb-8">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                    <BookOpen size={20} className="text-zinc-500 dark:text-zinc-400" />
                                    Continue Studying
                                </h2>
                                {currentDeckId && (
                                    <button 
                                        onClick={() => setView('study')}
                                        className="text-sm bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 px-3 py-1.5 rounded-lg font-medium transition-colors border border-zinc-200 dark:border-zinc-700 shadow-sm"
                                    >
                                        Return to Current
                                    </button>
                                )}
                            </div>
                            
                            <div className="flex flex-col gap-3">
                                {savedDecks.sort((a, b) => b.lastAccessed - a.lastAccessed).map(deck => (
                                    <div 
                                        key={deck.id}
                                        onClick={() => { if(editingDeckId !== deck.id) loadDeck(deck); }}
                                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 rounded-xl p-4 cursor-pointer transition-all flex items-center justify-between group shadow-sm hover:shadow-md min-h-[5rem]"
                                    >
                                        {editingDeckId === deck.id ? (
                                            <div className="flex-1 flex gap-2 items-center" onClick={e => e.stopPropagation()}>
                                                <input 
                                                    autoFocus
                                                    type="text" 
                                                    value={editDeckName}
                                                    onChange={e => setEditDeckName(e.target.value)}
                                                    onKeyDown={e => { if(e.key === 'Enter') saveDeckName(e); if(e.key === 'Escape') setEditingDeckId(null); }}
                                                    className="flex-1 p-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm font-bold text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500"
                                                />
                                                <button onClick={saveDeckName} className="px-3 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-lg text-sm">Save</button>
                                                <button onClick={() => setEditingDeckId(null)} className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"><X size={18}/></button>
                                            </div>
                                        ) : (
                                            <>
                                            <div className="flex flex-col flex-1 pr-4 overflow-hidden">
                                                <h3 className="font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-zinc-100 text-lg mb-1 transition-colors truncate">{deck.name}</h3>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-500">
                                                    <span className="flex items-center gap-1 whitespace-nowrap"><BookOpen size={12} /> {deck.cards.length} cards</span>
                                                    <span className="flex items-center gap-1 whitespace-nowrap">
                                                        <Clock size={12} /> 
                                                        {new Date(deck.lastAccessed).toLocaleDateString()}
                                                    </span>
                                                    {deck.currentIndex > 0 && deck.cards.length > 0 && (
                                                        <span className="text-zinc-600 dark:text-zinc-400 font-medium bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded whitespace-nowrap">
                                                            Progress: {Math.round((deck.currentIndex / deck.cards.length) * 100)}%
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                                                <button 
                                                    onClick={(e) => startEditingDeck(deck, e)}
                                                    className="p-2 text-zinc-400 dark:text-zinc-600 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                                                    title="Rename Deck"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button 
                                                    onClick={(e) => handleExportDeck(deck, e)}
                                                    className="p-2 text-zinc-400 dark:text-zinc-600 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                                                    title="Save/Export to JSON"
                                                >
                                                    <Download size={18} />
                                                </button>
                                                <button 
                                                    onClick={(e) => deleteDeck(deck.id, e)}
                                                    className="p-2 text-zinc-400 dark:text-zinc-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                                                    title="Delete Saved Deck"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Upload / Create Section */}
                    <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-800 transition-colors duration-300 mb-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Add New Deck</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Import, combine, or build your own</p>
                        </div>
                        {(currentDeckId && savedDecks.length === 0) && (
                        <button 
                            onClick={() => setView('study')}
                            className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        )}
                    </div>

                    <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-8 sm:p-12 flex flex-col items-center justify-center transition-all ${
                        isDragging ? 'border-blue-500 bg-blue-50 dark:border-zinc-500 dark:bg-zinc-800 scale-[1.02]' : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                        }`}
                    >
                        <div className="bg-white dark:bg-zinc-800 p-4 rounded-full shadow-sm mb-4 transition-colors duration-300">
                            <Upload size={32} className={`${isDragging ? 'text-blue-500 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-500'}`} />
                        </div>
                        <p className="text-zinc-500 dark:text-zinc-500 text-sm mb-6 text-center">Drag and drop your JSON file, or choose an option below</p>
                        
                        <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full max-w-sm mx-auto justify-center">
                            <label className="flex-1 min-w-[140px] bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-500 dark:hover:border-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 text-zinc-700 dark:text-zinc-300 font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-2">
                                <FileCode size={18} />
                                Import JSON
                                <input 
                                    type="file" 
                                    accept=".json" 
                                    className="hidden" 
                                    onChange={handleFileInput} 
                                />
                            </label>
                            
                            <button 
                                onClick={() => setShowCreateDeckModal(true)} 
                                className="flex-1 min-w-[140px] bg-zinc-900 dark:bg-white border border-zinc-900 dark:border-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-2"
                            >
                                <Plus size={18} />
                                New Deck
                            </button>
                            
                            {savedDecks.length >= 2 && (
                                <button 
                                    onClick={() => setShowCombineModal(true)} 
                                    className="w-full sm:w-auto flex-1 min-w-[140px] bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700/50 hover:bg-indigo-100 dark:hover:bg-indigo-800/50 text-indigo-700 dark:text-indigo-300 font-semibold py-2.5 px-4 rounded-lg cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-2"
                                >
                                    <Layers size={18} />
                                    Merge Decks
                                </button>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="mt-6 flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-3.5 rounded-lg border border-red-200 dark:border-red-800">
                        <AlertCircle size={20} className="shrink-0" />
                        <span className="text-sm font-medium">{error}</span>
                        </div>
                    )}
                    </div>

                    {/* Explore Library (GitHub Integrated) */}
                    <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-800 mb-8 transition-colors duration-300">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Explore Library</h2>
                                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Preset decks from GitHub Database</p>
                            </div>
                            <button 
                                onClick={fetchLibrary} 
                                className={`p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 ${isLibraryLoading ? 'animate-spin' : ''}`}
                            >
                                <RefreshCw size={18}/>
                            </button>
                        </div>
                        
                        {libraryError ? (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-500 text-sm flex gap-3 items-center">
                                <AlertCircle size={20}/> {libraryError}
                            </div>
                        ) : isLibraryLoading ? (
                            <div className="space-y-3">
                                <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse"></div>
                                <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse"></div>
                            </div>
                        ) : libraryDecks.length > 0 ? (
                            expandedLibraryFolder ? (
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2 mb-2">
                                        <button onClick={() => setExpandedLibraryFolder(null)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-zinc-500 transition-colors">
                                            <ChevronLeft size={20}/>
                                        </button>
                                        <h3 className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                                            <Folder size={18} className="text-blue-500" /> 
                                            {expandedLibraryFolder}
                                        </h3>
                                    </div>
                                    <div className="grid gap-3">
                                        {libraryDecks.filter(d => (d.folder || 'Main Collection') === expandedLibraryFolder).map(deck => (
                                            <div key={deck.file} className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-950/30 group hover:border-zinc-400 transition-colors">
                                                <div>
                                                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{deck.name}</h4>
                                                    <div className="flex gap-3 text-[10px] text-zinc-500 uppercase font-bold mt-0.5">
                                                        <span>{deck.subject}</span>
                                                        <span>{deck.doc}</span>
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => installLibraryDeck(deck)} 
                                                    disabled={isInstalling === deck.file}
                                                    className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold rounded-lg shadow-sm hover:scale-105 transition-transform disabled:opacity-50"
                                                >
                                                    {isInstalling === deck.file ? 'Installing...' : 'Install'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-3">
                                    {Object.entries(
                                        libraryDecks.reduce((acc, deck) => {
                                            const folder = deck.folder || 'Main Collection';
                                            if (!acc[folder]) acc[folder] = [];
                                            acc[folder].push(deck);
                                            return acc;
                                        }, {})
                                    ).map(([folderName, decks]) => (
                                        <div 
                                            key={folderName} 
                                            onClick={() => setExpandedLibraryFolder(folderName)}
                                            className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-950/30 group hover:border-zinc-400 cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-lg">
                                                    <Folder size={20} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">{folderName}</h4>
                                                    <div className="text-xs text-zinc-500 mt-0.5">{decks.length} deck{decks.length !== 1 && 's'}</div>
                                                </div>
                                            </div>
                                            <ChevronRight size={18} className="text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300" />
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : (
                            <div className="text-center py-4 text-zinc-500 text-sm italic">
                                {GITHUB_USER === "YOUR_USERNAME" ? "Set your GitHub username in the code to see library decks." : "No decks found in the library catalog."}
                            </div>
                        )}
                    </div>

                </div>
                );
            }

            // Study View
            const currentCard = activeCards[currentIndex] || {};
            const progress = activeCards.length > 0 ? ((currentIndex + 1) / activeCards.length) * 100 : 0;
            
            // Standardize ID for actions so review clones modify the original source card
            const activeIdForActions = currentCard.originalId || currentCard.id;
            
            const isMastered = activeIdForActions ? mastered.includes(activeIdForActions) : false;
            const favFolder = folders.find(f => f.id === 'favorites');
            const isFav = favFolder ? favFolder.cards.includes(activeIdForActions) : false;
            
            // Check if card is in ANY custom folder
            const inCustomFolder = folders.some(f => f.id !== 'favorites' && f.cards.includes(activeIdForActions));
            
            // Conditionally apply class to prevent unwanted animations
            const slideClass = slideDirection === 'next' ? 'anim-next' : slideDirection === 'prev' ? 'anim-prev' : '';

            return (
                <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200 flex flex-col font-sans transition-colors duration-300">
                
                {/* Specific Card "Save to Folder" Modal */}
                {savingCardId && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => setSavingCardId(null)}>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-sm p-6 flex flex-col shadow-2xl transition-colors duration-300" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Save to Folder</h2>
                                <button onClick={() => setSavingCardId(null)} className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors">
                                    <X size={20} />
                                </button>
                            </div>
                            
                            <div className="max-h-60 overflow-y-auto mb-4 flex flex-col gap-2 p-1 custom-scrollbar">
                                {folders.filter(f => f.id !== 'favorites').map(f => (
                                    <label key={f.id} className="flex items-center gap-3 p-3 border border-zinc-200 dark:border-zinc-700 rounded-xl cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                                        <input 
                                            type="checkbox" 
                                            checked={f.cards.includes(savingCardId)} 
                                            onChange={() => toggleCardInFolder(f.id, savingCardId)}
                                            className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-600 text-zinc-900 focus:ring-zinc-900 dark:focus:ring-white accent-zinc-900 dark:accent-zinc-100 cursor-pointer"
                                        />
                                        <Folder size={18} className="text-zinc-500 dark:text-zinc-400" />
                                        <span className="font-medium text-zinc-800 dark:text-zinc-200 flex-1">{f.name}</span>
                                    </label>
                                ))}
                                {folders.filter(f => f.id !== 'favorites').length === 0 && (
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-4">No custom folders yet.</p>
                                )}
                            </div>

                            <div className="flex gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                                <input 
                                    type="text"
                                    value={newFolderName}
                                    onChange={e => setNewFolderName(e.target.value)}
                                    placeholder="New folder name..."
                                    className="flex-1 p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors"
                                    onKeyDown={e => e.key === 'Enter' && createFolderAndSave(savingCardId)}
                                />
                                <button onClick={() => createFolderAndSave(savingCardId)} className="px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-bold text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-sm">
                                    Create
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* General Manage Folders Modal (From Sidebar) */}
                {showFolderModal && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => setShowFolderModal(false)}>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-sm p-6 flex flex-col shadow-2xl transition-colors duration-300" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Manage Folders</h2>
                                <button onClick={() => setShowFolderModal(false)} className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors">
                                    <X size={20} />
                                </button>
                            </div>
                            
                            <div className="max-h-60 overflow-y-auto mb-4 flex flex-col gap-2 p-1 custom-scrollbar">
                                {folders.filter(f => f.id !== 'favorites').map(f => (
                                    <div key={f.id} className="flex items-center gap-3 p-3 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 transition-colors">
                                        <Folder size={18} className="text-zinc-500 dark:text-zinc-400" />
                                        <span className="font-medium text-zinc-800 dark:text-zinc-200 flex-1">{f.name}</span>
                                        <button onClick={() => deleteFolder(f.id)} className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors" title="Delete Folder">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                {folders.filter(f => f.id !== 'favorites').length === 0 && (
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-4">No custom folders yet. Create one below!</p>
                                )}
                            </div>

                            <div className="flex gap-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                                <input 
                                    type="text"
                                    value={newFolderName}
                                    onChange={e => setNewFolderName(e.target.value)}
                                    placeholder="New folder name..."
                                    className="flex-1 p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 transition-colors"
                                    onKeyDown={e => e.key === 'Enter' && createFolderAndSave(null)}
                                />
                                <button onClick={() => createFolderAndSave(null)} className="px-4 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-bold text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-sm">
                                    Create
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Editing/Creation Modal */}
                {editingCard && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-sm" onClick={() => setEditingCard(null)}>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-4 shadow-2xl transition-colors duration-300" onClick={e => e.stopPropagation()}>
                            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                                {editingCard.isNew ? 'Create Flashcard' : 'Edit Flashcard'}
                            </h2>
                            
                            <div>
                                <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Section (Bottom Right)</label>
                                <input 
                                    type="text" 
                                    value={editingCard.sec || ''} 
                                    onChange={e => setEditingCard({...editingCard, sec: e.target.value})} 
                                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-500 transition-colors" 
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Question (Front)</label>
                                <textarea 
                                    autoFocus={editingCard.isNew}
                                    rows="3" 
                                    value={editingCard.q} 
                                    onChange={e => setEditingCard({...editingCard, q: e.target.value})} 
                                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-500 resize-none transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Answer (Back)</label>
                                <textarea 
                                    rows="4" 
                                    value={editingCard.a} 
                                    onChange={e => setEditingCard({...editingCard, a: e.target.value})} 
                                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-500 resize-none transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-1">Image URL (optional, shown on the front)</label>
                                <input
                                    type="text"
                                    placeholder="https://..."
                                    value={editingCard.img || ''}
                                    onChange={e => setEditingCard({...editingCard, img: e.target.value.trim()})}
                                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg p-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-500 dark:focus:border-zinc-500 transition-colors"
                                />
                                {editingCard.img && <img src={resolveImg(editingCard.img)} alt="" className="mt-2 max-h-32 rounded-lg object-contain" />}
                            </div>

                            <div className="flex justify-end gap-3 mt-4">
                                <button onClick={() => setEditingCard(null)} className="px-4 py-2 rounded-lg font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">Cancel</button>
                                <button onClick={saveEditedCard} className="px-4 py-2 rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 transition-colors">
                                    {editingCard.isNew ? 'Add Card' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Sidebar Overlay */}
                {isSidebarOpen && (
                    <div 
                    className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <div className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 z-50 transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
                    <div className="p-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-300">
                    <h2 className="font-bold text-lg text-zinc-900 dark:text-white">Cards In View</h2>
                    <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                    {activeCards.length === 0 ? (
                        <div className="p-4 text-center text-sm text-zinc-500 mt-4">
                        No cards found in this view.
                        </div>
                    ) : (
                        activeCards.map((card, idx) => (
                        <div
                            key={card.id}
                            draggable={filter !== 'mastered'}
                            onDragStart={() => { dragItem.current = idx; }}
                            onDragEnter={() => { dragOverItem.current = idx; }}
                            onDragEnd={handleSort}
                            onDragOver={(e) => e.preventDefault()}
                            className={`flex items-center w-full p-2 rounded-lg mb-1 transition-colors ${currentIndex === idx ? 'bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border border-transparent'}`}
                        >
                            {filter !== 'mastered' && (
                                <div className="cursor-grab active:cursor-grabbing text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400 mr-2 flex-shrink-0 transition-colors" title="Drag to reorder">
                                    <GripVertical size={16} />
                                </div>
                            )}
                            <button
                                onClick={() => { 
                                    setSlideDirection('none'); // Instant jump for sidebar clicks
                                    setCurrentIndex(idx); 
                                    setIsFlipped(false); 
                                    setIsSidebarOpen(false); 
                                }}
                                className="flex-1 text-left text-sm line-clamp-2 text-zinc-700 dark:text-zinc-300"
                            >
                                {card.img && <img src={resolveImg(card.img)} alt="" loading="lazy" draggable="false" className="float-left w-10 h-10 object-cover rounded mr-2" />}
                                {card.sec && <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500 mr-2">[{card.sec}]</span>}
                                {card.q}
                            </button>
                        </div>
                        ))
                    )}
                    </div>
                    <button onClick={() => { setIsSidebarOpen(false); setShowFolderModal(true); }} className="p-4 border-t border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"><Settings size={14}/> Manage Folders</button>
                </div>

                {/* Header */}
                <header className="bg-white dark:bg-zinc-900 shadow-sm border-b border-zinc-200 dark:border-zinc-800 px-2 sm:px-4 py-3 flex items-center justify-between sticky top-0 z-10 transition-colors duration-300 gap-2 sm:gap-4 w-full">
                    {/* Left Container */}
                    <div className="flex items-center shrink-0">
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                            title="Open Menu"
                        >
                            <MenuIcon size={22} />
                        </button>
                        <div className="hidden md:flex items-center gap-2 ml-2 mr-4">
                            <span className="font-bold text-zinc-900 dark:text-white whitespace-nowrap">Card {activeCards.length > 0 ? currentIndex + 1 : 0}</span>
                            <span className="text-sm text-zinc-500 dark:text-zinc-500 whitespace-nowrap">of {activeCards.length}</span>
                        </div>
                    </div>
                    
                    {/* Tab Bar Container (Drop Target) */}
                    <div className="flex-1 overflow-x-auto flex items-center gap-2 hide-scrollbar">
                        <button
                            onClick={() => { setFilter('all'); setSlideDirection('none'); setCurrentIndex(0); setIsFlipped(false); }}
                            className={`shrink-0 px-4 py-1.5 text-sm font-bold rounded-full transition-colors ${filter === 'all' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'}`}
                        >
                            All Cards
                        </button>
                        
                        {folders.map(f => {
                            const isActive = filter === f.id;
                            const isFav = f.id === 'favorites';
                            const isDragOver = dragOverFolderId === f.id;
                            const count = f.cards.filter(id => !mastered.includes(id)).length;
                            
                            return (
                                <button
                                    key={f.id}
                                    onClick={() => { setFilter(f.id); setSlideDirection('none'); setCurrentIndex(0); setIsFlipped(false); }}
                                    onDragOver={(e) => { e.preventDefault(); setDragOverFolderId(f.id); }}
                                    onDragLeave={() => setDragOverFolderId(null)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const cardId = e.dataTransfer.getData("cardId");
                                        if (cardId) addCardToFolder(f.id, cardId);
                                        setDragOverFolderId(null);
                                    }}
                                    className={`shrink-0 px-4 py-1.5 text-sm font-bold rounded-full transition-all flex items-center gap-1.5 ${isActive ? (isFav ? 'bg-amber-500 text-white shadow-sm' : 'bg-blue-500 text-white shadow-sm') : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'} ${isDragOver ? 'scale-110 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-zinc-900' : ''}`}
                                >
                                    {isFav ? <Star size={14} fill={isActive ? "currentColor" : "none"}/> : <Folder size={14}/>}
                                    {f.name} ({count})
                                </button>
                            );
                        })}
                        
                        <button
                            onClick={() => { setFilter('mastered'); setSlideDirection('none'); setCurrentIndex(0); setIsFlipped(false); }}
                            className={`shrink-0 px-4 py-1.5 text-sm font-bold rounded-full transition-colors flex items-center gap-1.5 ${filter === 'mastered' ? 'bg-emerald-500 text-white shadow-sm' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'}`}
                        >
                            <CheckCircle size={14}/> Known ({mastered.length})
                        </button>
                    </div>

                    {/* Right Container */}
                    <div className="flex items-center shrink-0 gap-1 sm:gap-2 ml-2">
                        <button 
                            onClick={handleAddCard}
                            className="p-2 hover:bg-zinc-100 dark:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                            title="Add Flashcard"
                        >
                            <Plus size={22} />
                        </button>
                        <button 
                            onClick={() => setView('setup')}
                            className="p-2 hover:bg-zinc-100 dark:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                            title="Return to Dashboard"
                        >
                            <Home size={22} />
                        </button>
                    </div>
                </header>

                {/* Progress Bar (Top) */}
                <div className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 transition-colors duration-300">
                    <div 
                    className="h-full bg-zinc-800 dark:bg-zinc-500 transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Main Flashcard Area */}
                <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
                    
                    {allCards.length === 0 ? (
                        <div className="w-full flex flex-col items-center justify-center flex-1 text-zinc-500">
                            <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
                                <Plus size={48} className="text-zinc-400 dark:text-zinc-500" />
                            </div>
                            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">This deck is empty</h2>
                            <p className="text-center px-4 font-medium text-zinc-600 dark:text-zinc-400 max-w-sm mb-6">
                                Create your first flashcard to start studying.
                            </p>
                            <button 
                                onClick={handleAddCard}
                                className="px-6 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-bold shadow-md hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors flex items-center gap-2"
                            >
                                <Plus size={20} /> Create Flashcard
                            </button>
                        </div>
                    ) : activeCards.length === 0 ? (
                        <div className="w-full flex flex-col items-center justify-center flex-1 text-zinc-500">
                            {filter !== 'all' && filter !== 'mastered' ? <Folder size={48} className="mb-4 opacity-60 dark:opacity-40 text-zinc-400 dark:text-zinc-500" /> : <CheckCircle size={48} className="mb-4 opacity-60 dark:opacity-40 text-emerald-500 dark:text-emerald-400" />}
                            <p className="text-center px-4 font-medium text-zinc-600 dark:text-zinc-400 max-w-sm">
                                {filter !== 'all' && filter !== 'mastered' ? "This folder is empty. Click the 'Folder+' icon on a card to add it here." : 
                                filter === 'mastered' ? "No mastered cards yet." : 
                                "You've mastered all the cards! Great job!"}
                            </p>
                            {filter !== 'all' && (
                                <button 
                                onClick={() => { setFilter('all'); setSlideDirection('none'); setCurrentIndex(0); }} 
                                className="mt-6 px-5 py-2.5 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 rounded-lg transition-colors font-bold text-sm shadow-sm"
                                >
                                Return to Study View
                                </button>
                            )}
                        </div>
                    ) : (
                    <div className="w-full flex justify-center items-center flex-1 relative">
                        {/* Desktop Prev Button */}
                        <button 
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="hidden sm:flex absolute left-4 md:left-8 p-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full shadow-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 z-10"
                        >
                        <ChevronLeft size={32} />
                        </button>

                        {/* 3D Card Container (Draggable) */}
                        <div 
                        key={currentCard.id} // Utilizing card ID enforces pure clean remounts for flawless animation triggering
                        draggable="true"
                        onDragStart={(e) => {
                            e.dataTransfer.setData("cardId", activeIdForActions);
                            // Setting effect for drop
                            e.dataTransfer.effectAllowed = "copyMove";
                        }}
                        className={`relative w-full ${currentCard.img ? 'max-w-2xl' : 'max-w-lg'} cursor-pointer group select-none ${slideClass} active:cursor-grabbing`}
                        style={{ perspective: '1200px', minHeight: '300px', height: currentCard.img ? 'clamp(380px, 68vh, 760px)' : 'clamp(300px, 55vh, 540px)' }}
                        onClick={handleCardTap}
                        onTouchStart={onTouchStart}
                        onTouchMove={onTouchMove}
                        onTouchEnd={onTouchEnd}
                        >
                        {/* Review Indicator (Moved above the card to prevent overlap) */}
                        {currentCard.isReview && (
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-300 text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 z-20 shadow-sm border border-indigo-200 dark:border-indigo-700 pointer-events-none">
                                <RefreshCw size={12} /> Review
                            </div>
                        )}

                        {/* Card Inner (Handles 3D Transform) */}
                        <div 
                            className="w-full h-full relative"
                            style={{ 
                            transformStyle: 'preserve-3d', 
                            WebkitTransformStyle: 'preserve-3d', // Safari Fix
                            transition: 'transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1), -webkit-transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1)',
                            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                            WebkitTransform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                            }}
                        >
                            {/* FRONT FACE */}
                            <div 
                            className="absolute inset-0 w-full h-full bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 flex flex-col p-6 sm:p-8 text-center transition-colors duration-300"
                            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(0deg)', WebkitTransform: 'rotateY(0deg)' }} // Safari Fix
                            >
                            
                            {/* Header Buttons Area */}
                            <div className="absolute top-3 right-3 flex items-center gap-1 z-20">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setEditingCard({...currentCard, id: activeIdForActions}); }}
                                    className={`p-2 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800/50`}
                                    title="Edit Card"
                                >
                                    <Edit2 size={20} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); toggleCardInFolder('favorites', activeIdForActions); }}
                                    className={`p-2 rounded-full transition-colors ${isFav ? 'text-amber-500 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/20 hover:bg-amber-200 dark:hover:bg-amber-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800/50'}`}
                                    title={isFav ? "Remove from Favorites" : "Add to Favorites"}
                                >
                                    <Star size={22} fill={isFav ? "currentColor" : "none"} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setSavingCardId(activeIdForActions); }}
                                    className={`p-2 rounded-full transition-colors ${inCustomFolder ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-500/20 hover:bg-blue-200 dark:hover:bg-blue-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800/50'}`}
                                    title="Save to Folders"
                                >
                                    <FolderPlus size={22} />
                                </button>
                                <button 
                                    onClick={handleTryAgain}
                                    className={`p-2 rounded-full transition-colors text-zinc-400 hover:text-indigo-600 hover:bg-indigo-100 dark:text-zinc-500 dark:hover:text-indigo-400 dark:hover:bg-indigo-500/30`}
                                    title="Try Again (Review in 5 cards)"
                                >
                                    <RefreshCw size={20} />
                                </button>
                                <button 
                                    onClick={(e) => toggleMastered(activeIdForActions, e)}
                                    className={`p-2 rounded-full transition-colors ${isMastered ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 hover:bg-emerald-200 dark:hover:bg-emerald-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-700'}`}
                                    title={isMastered ? "Unmark Mastered" : "Mark as Mastered (Eliminate)"}
                                >
                                    <CheckCircle size={22} />
                                </button>
                            </div>

                            {/* Corner Labels */}
                            <div className="absolute top-5 left-5 flex items-center gap-2">
                                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">{currentIndex + 1}</span>
                                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 font-bold">{subjectLabel}</span>
                            </div>
                            <div className="absolute bottom-5 left-5 text-xs font-mono text-zinc-500 dark:text-zinc-400">{docLabel}</div>
                            <div className="absolute bottom-5 right-5 text-xs font-mono text-zinc-500 dark:text-zinc-400">{currentCard.sec}</div>
                            
                            <div ref={frontScrollRef} className="flex-1 overflow-y-auto mt-10 mb-10 px-2 flex flex-col custom-scrollbar">
                                {currentCard.img ? (
                                    <div className="flex-1 min-h-0 flex flex-col items-center gap-3">
                                        <img
                                            src={resolveImg(currentCard.img)}
                                            alt=""
                                            draggable="false"
                                            className="flex-1 min-h-0 w-full object-contain rounded-lg"
                                        />
                                        <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white leading-snug">
                                        {currentCard.q}
                                        </h2>
                                    </div>
                                ) : (
                                <h2 className="m-auto text-xl sm:text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white leading-snug py-2">
                                {currentCard.q}
                                </h2>
                                )}
                            </div>
                            
                            {/* Tap hint */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center gap-1 text-sm">
                                <RotateCcw size={14} /> Tap/Space to flip · ↑↓ scroll · ←→ navigate
                            </div>
                            </div>

                            {/* BACK FACE */}
                            <div 
                            className="absolute inset-0 w-full h-full bg-zinc-50 dark:bg-zinc-800 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-700 flex flex-col p-6 sm:p-8 text-center transition-colors duration-300"
                            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', WebkitTransform: 'rotateY(180deg)' }} // Safari Fix
                            >
                            
                            {/* Header Buttons Area */}
                            <div className="absolute top-3 right-3 flex items-center gap-1 z-20">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setEditingCard({...currentCard, id: activeIdForActions}); }}
                                    className={`p-2 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-700`}
                                    title="Edit Card"
                                >
                                    <Edit2 size={20} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); toggleCardInFolder('favorites', activeIdForActions); }}
                                    className={`p-2 rounded-full transition-colors ${isFav ? 'text-amber-500 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/20 hover:bg-amber-200 dark:hover:bg-amber-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-700'}`}
                                    title={isFav ? "Remove from Favorites" : "Add to Favorites"}
                                >
                                    <Star size={22} fill={isFav ? "currentColor" : "none"} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setSavingCardId(activeIdForActions); }}
                                    className={`p-2 rounded-full transition-colors ${inCustomFolder ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-500/20 hover:bg-blue-200 dark:hover:bg-blue-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-700'}`}
                                    title="Save to Folders"
                                >
                                    <FolderPlus size={22} />
                                </button>
                                <button 
                                    onClick={handleTryAgain}
                                    className={`p-2 rounded-full transition-colors text-zinc-400 hover:text-indigo-600 hover:bg-indigo-100 dark:text-zinc-500 dark:hover:text-indigo-400 dark:hover:bg-indigo-500/30`}
                                    title="Try Again (Review in 5 cards)"
                                >
                                    <RefreshCw size={20} />
                                </button>
                                <button 
                                    onClick={(e) => toggleMastered(activeIdForActions, e)}
                                    className={`p-2 rounded-full transition-colors ${isMastered ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 hover:bg-emerald-200 dark:hover:bg-emerald-500/30' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-700'}`}
                                    title={isMastered ? "Unmark Mastered" : "Mark as Mastered (Eliminate)"}
                                >
                                    <CheckCircle size={22} />
                                </button>
                            </div>

                            {/* Corner Labels */}
                            <div className="absolute top-5 left-5 flex items-center gap-2">
                                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">{currentIndex + 1}</span>
                                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 font-bold">{subjectLabel}</span>
                            </div>
                            <div className="absolute bottom-5 left-5 text-xs font-mono text-zinc-500 dark:text-zinc-400">{docLabel}</div>
                            <div className="absolute bottom-5 right-5 text-xs font-mono text-zinc-500 dark:text-zinc-400">{currentCard.sec}</div>
                            
                            <div ref={backScrollRef} className="flex-1 overflow-y-auto mt-10 mb-10 px-2 flex flex-col custom-scrollbar">
                                {currentCard.img ? (
                                    <div className="my-auto flex flex-col sm:flex-row items-center gap-4 sm:gap-6 py-2 w-full">
                                        <img
                                            src={resolveImg(currentCard.img)}
                                            alt=""
                                            draggable="false"
                                            className="max-h-32 sm:max-h-80 w-auto max-w-full sm:max-w-[45%] object-contain rounded-lg flex-shrink-0"
                                        />
                                        <p className="flex-1 text-base sm:text-lg text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-line text-left [&::first-line]:text-xl [&::first-line]:font-bold">
                                        {currentCard.a}
                                        </p>
                                    </div>
                                ) : (
                                <p className="m-auto text-lg sm:text-xl md:text-2xl text-zinc-800 dark:text-zinc-100 font-bold leading-relaxed py-2 whitespace-pre-line">
                                {currentCard.a}
                                </p>
                                )}
                            </div>
                            </div>
                        </div>
                        </div>

                        {/* Desktop Next Button */}
                        <button 
                        onClick={handleNext}
                        disabled={currentIndex === activeCards.length - 1}
                        className="hidden sm:flex absolute right-4 md:right-8 p-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full shadow-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 z-10"
                        >
                        <ChevronRight size={32} />
                        </button>
                    </div>
                    )}

                    {/* Bottom Navigation Slider */}
                    {activeCards.length > 0 && (
                    <div className="w-full max-w-lg mt-8 mb-4 sm:mb-0 flex flex-col gap-3 z-10 px-2">
                        <div className="flex justify-between items-center text-xs font-bold text-zinc-600 dark:text-zinc-400">
                        <span className="w-8">1</span>
                        <span className="text-zinc-800 bg-white border border-zinc-200 dark:text-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 px-3 py-1.5 rounded-full shadow-sm tracking-wide transition-colors duration-300">
                            SECTION {currentCard.sec || 'N/A'}
                        </span>
                        <span className="w-8 text-right">{activeCards.length}</span>
                        </div>
                        <input
                        type="range"
                        min={0}
                        max={activeCards.length > 0 ? activeCards.length - 1 : 0}
                        value={currentIndex}
                        onChange={(e) => {
                            const newIndex = Number(e.target.value);
                            setSlideDirection('none'); // Instant transition
                            setCurrentIndex(newIndex);
                            setIsFlipped(false);
                        }}
                        className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-600 dark:accent-zinc-400 focus:outline-none focus:ring-4 focus:ring-zinc-500/30 transition-all duration-300"
                        />
                    </div>
                    )}

                </main>

                {/* Mobile Footer Guide */}
                <footer className="sm:hidden bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 p-4 text-center text-sm text-zinc-500 dark:text-zinc-400 flex justify-between items-center pb-8 transition-colors duration-300">
                    <span>← Swipe Prev</span>
                    <span className="flex items-center gap-1 font-bold"><RotateCcw size={14} /> Tap to Flip</span>
                    <span>Swipe Next →</span>
                </footer>
                </div>
            );
        }

        
    
export default App;
