import React, { useMemo, useState } from 'react';
import {
    baseCertificatesList,
    Certificate,
    CertificateOverrides,
    getCertificateOverrides,
    saveCertificateOverrides,
} from '@/lib/certificates';
import { verifyAdminPassword, setAdminPassword, clearAdminPassword, getAdminPassword } from '@/lib/adminApi';
import { toast } from '@/hooks/use-toast';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/common/SEO';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';
import {
    Search,
    Lock,
    Save,
    FileText,
    ExternalLink,
    LogOut,
    Plus,
    Trash2,
    RotateCcw,
    Upload,
    BookOpen,
} from 'lucide-react';

const AUTH_KEY = 'adminAuthenticated';
const DOCS_DRIVE_URL = 'https://drive.google.com/drive/folders/1riPITGnsqDdkIUxNfURQKYJoGfc9vxRF?usp=sharing';
const BOOKS_DRIVE_URL = 'https://drive.google.com/drive/folders/1N6OBPgIMpF9eu14RVYntOHIRtqcbSQtZ?usp=sharing';

async function compressImageFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Invalid image file'));
            img.onload = () => {
                const maxWidth = 1000;
                const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(reader.result as string);
                    return;
                }
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    });
}

const Admin = () => {
    const [authed, setAuthed] = useState(
        () => sessionStorage.getItem(AUTH_KEY) === 'true' && !!getAdminPassword()
    );
    const [authBusy, setAuthBusy] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // Certificates state
    const [savedOverrides, setSavedOverrides] = useState<CertificateOverrides>(() =>
        getCertificateOverrides()
    );
    const [draftOverrides, setDraftOverrides] = useState<CertificateOverrides>(() =>
        getCertificateOverrides()
    );
    const [search, setSearch] = useState('');

    // New certificate form
    const [newName, setNewName] = useState('');
    const [newImage, setNewImage] = useState('');
    const [uploadingImg, setUploadingImg] = useState(false);

    const hasUnsavedChanges = useMemo(
        () => JSON.stringify(draftOverrides) !== JSON.stringify(savedOverrides),
        [draftOverrides, savedOverrides]
    );

    const allCertificates = useMemo<Certificate[]>(() => {
        const hiddenSet = new Set(draftOverrides.hidden);
        const customCerts = draftOverrides.added
            .filter((c) => !hiddenSet.has(c.id))
            .map((c) => ({
                ...c,
                name: draftOverrides.renamed[c.id] ?? c.name,
                isCustom: true,
            }));

        const builtIn = baseCertificatesList
            .filter((c) => !hiddenSet.has(c.id))
            .map((c) => ({
                ...c,
                name: draftOverrides.renamed[c.id] ?? c.name,
            }));

        return [...customCerts, ...builtIn];
    }, [draftOverrides]);

    const filteredCertificates = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return allCertificates;
        return allCertificates.filter((c) => c.name.toLowerCase().includes(q));
    }, [allCertificates, search]);

    const handleRename = (id: string, value: string) => {
        setDraftOverrides((prev) => ({
            ...prev,
            renamed: {
                ...prev.renamed,
                [id]: value,
            },
        }));
    };

    const handleRemove = (cert: Certificate) => {
        setDraftOverrides((prev) => {
            if (cert.isCustom) {
                return {
                    ...prev,
                    added: prev.added.filter((c) => c.id !== cert.id),
                };
            }
            return {
                ...prev,
                hidden: prev.hidden.includes(cert.id) ? prev.hidden : [...prev.hidden, cert.id],
            };
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingImg(true);
        try {
            const dataUrl = await compressImageFile(file);
            setNewImage(dataUrl);
        } catch (err) {
            toast({
                title: 'Upload Error',
                description: (err as Error).message || 'Could not load image.',
                variant: 'destructive',
            });
        } finally {
            setUploadingImg(false);
        }
    };

    const handleAddCertificate = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = newName.trim();
        const trimmedImage = newImage.trim();

        if (!trimmedName || !trimmedImage) {
            toast({
                title: 'Missing Fields',
                description: 'Enter a certificate name and upload or paste an image.',
                variant: 'destructive',
            });
            return;
        }

        const newCert: Certificate = {
            id: `custom-${Date.now()}`,
            name: trimmedName,
            image: trimmedImage,
            isCustom: true,
        };

        const nextOverrides: CertificateOverrides = {
            ...draftOverrides,
            added: [newCert, ...draftOverrides.added],
        };

        setDraftOverrides(nextOverrides);
        saveCertificateOverrides(nextOverrides);
        setSavedOverrides(nextOverrides);
        setNewName('');
        setNewImage('');
        toast({ title: 'Certificate Added', description: `${trimmedName} is now live.` });
    };

    const handleSave = () => {
        try {
            saveCertificateOverrides(draftOverrides);
            setSavedOverrides(draftOverrides);
            toast({ title: 'Saved', description: 'Certificate changes updated.' });
        } catch (err) {
            toast({
                title: 'Save Error',
                description: (err as Error).message || 'Could not save changes.',
                variant: 'destructive',
            });
        }
    };

    const handleReset = () => {
        setDraftOverrides(savedOverrides);
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthBusy(true);
        const ok = await verifyAdminPassword(password);
        setAuthBusy(false);
        if (ok) {
            setAdminPassword(password);
            sessionStorage.setItem(AUTH_KEY, 'true');
            setAuthed(true);
            setError('');
        } else {
            setError('Incorrect password');
            setPassword('');
        }
    };

    const logout = () => {
        sessionStorage.removeItem(AUTH_KEY);
        clearAdminPassword();
        setAuthed(false);
    };

    // Clean Login Gate
    if (!authed) {
        return (
            <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white overflow-hidden font-sans">
                <SEO title="Admin — Sowmiyan S" description="Admin login." robots="noindex, nofollow" />
                <div
                    className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px]"
                    aria-hidden="true"
                />
                <FloatingCornerCloud position="top-left" variant="red" duration={8} sizeClass="w-36 sm:w-48" />
                <FloatingCornerCloud position="bottom-right" variant="white" duration={9} sizeClass="w-40 sm:w-56" />

                <TechNav />

                <div className="relative z-10 min-h-screen flex items-center justify-center p-4 pt-24">
                    <form
                        onSubmit={handleLogin}
                        className="w-full max-w-sm border-3 border-zinc-900 bg-white shadow-[6px_6px_0px_#18181B] p-6 sm:p-8 flex flex-col gap-5"
                    >
                        <div className="flex items-center gap-3 pb-3 border-b-2 border-zinc-900">
                            <div className="w-9 h-9 bg-red-600 border-2 border-zinc-900 flex items-center justify-center text-white shrink-0">
                                <Lock size={17} />
                            </div>
                            <h1 className="text-xl font-heading font-black uppercase tracking-tight text-zinc-950">
                                Admin
                            </h1>
                        </div>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                            placeholder="Password"
                            className="w-full px-4 py-3 bg-stone-50 border-2 border-zinc-900 text-zinc-950 font-sans text-sm focus:outline-none focus:bg-white focus:border-red-600 transition-colors"
                        />

                        {error && (
                            <span className="text-xs font-sans font-bold text-red-600 text-center">
                                {error}
                            </span>
                        )}

                        <button
                            type="submit"
                            disabled={authBusy}
                            className="py-3 bg-red-600 hover:bg-zinc-950 text-white font-sans font-bold text-xs uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {authBusy ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white overflow-x-hidden font-sans">
            <SEO title="Admin — Sowmiyan S" description="Admin panel." robots="noindex, nofollow" />

            <div
                className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
                aria-hidden="true"
            />
            <div
                className="absolute right-0 top-44 w-[360px] sm:w-[480px] pointer-events-none opacity-[0.06] select-none z-0"
                aria-hidden="true"
            >
                <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
            </div>

            <TechNav />

            <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-10 lg:px-16 max-w-7xl mx-auto flex flex-col gap-6 sm:gap-8">
                {/* Top Bar: Title, Documents Button, Save, Exit */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-3 border-zinc-900 bg-white shadow-[6px_6px_0px_#18181B] p-4 sm:p-6">
                    <h1 className="text-2xl sm:text-4xl font-heading font-black uppercase tracking-tight text-zinc-950">
                        Admin
                    </h1>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href={DOCS_DRIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-stone-100 text-zinc-950 border-2 border-zinc-900 shadow-brutal-sm text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            <FileText size={14} className="text-red-600" />
                            <span>Documents</span>
                            <ExternalLink size={12} className="text-zinc-500" />
                        </a>

                        <a
                            href={BOOKS_DRIVE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-stone-100 text-zinc-950 border-2 border-zinc-900 shadow-brutal-sm text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            <BookOpen size={14} className="text-red-600" />
                            <span>Books</span>
                            <ExternalLink size={12} className="text-zinc-500" />
                        </a>

                        {hasUnsavedChanges && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-zinc-900 border-2 border-zinc-900 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                                <RotateCcw size={13} />
                                <span>Reset</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={!hasUnsavedChanges}
                            className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider border-2 border-zinc-900 shadow-brutal-sm transition-colors cursor-pointer disabled:opacity-50 ${
                                hasUnsavedChanges
                                    ? 'bg-red-600 hover:bg-zinc-950 text-white'
                                    : 'bg-zinc-950 text-white'
                            }`}
                        >
                            <Save size={14} />
                            <span>{hasUnsavedChanges ? 'Save Changes' : 'Saved'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={logout}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold uppercase text-zinc-700 hover:text-white hover:bg-red-600 border-2 border-zinc-900 bg-white shadow-brutal-sm transition-colors cursor-pointer"
                            title="Log out"
                        >
                            <LogOut size={13} />
                            <span>Exit</span>
                        </button>
                    </div>
                </div>

                {/* Add New Certificate */}
                <form
                    onSubmit={handleAddCertificate}
                    className="border-3 border-zinc-900 bg-white shadow-[6px_6px_0px_#18181B] p-4 sm:p-6 flex flex-col gap-4"
                >
                    <h2 className="text-lg sm:text-xl font-heading font-black uppercase tracking-tight text-zinc-950 border-b-2 border-zinc-900 pb-2.5">
                        Add Certificate
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-end">
                        <div className="md:col-span-5 flex flex-col gap-1.5">
                            <label className="text-xs font-bold uppercase text-zinc-700">
                                Certificate Name
                            </label>
                            <input
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. AWS Solutions Architect"
                                className="w-full px-3.5 py-2.5 bg-stone-50 border-2 border-zinc-900 text-sm text-zinc-950 focus:outline-none focus:bg-white focus:border-red-600"
                            />
                        </div>

                        <div className="md:col-span-4 flex flex-col gap-1.5">
                            <label className="text-xs font-bold uppercase text-zinc-700">
                                Image URL or Upload
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newImage}
                                    onChange={(e) => setNewImage(e.target.value)}
                                    placeholder="Paste URL or upload file..."
                                    className="flex-1 min-w-0 px-3.5 py-2.5 bg-stone-50 border-2 border-zinc-900 text-sm text-zinc-950 focus:outline-none focus:bg-white focus:border-red-600"
                                />
                                <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-stone-100 hover:bg-zinc-900 hover:text-white border-2 border-zinc-900 text-xs font-bold uppercase cursor-pointer shrink-0 transition-colors">
                                    <Upload size={14} />
                                    <span>{uploadingImg ? '...' : 'Upload'}</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="md:col-span-3">
                            <button
                                type="submit"
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal-sm text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                                <Plus size={16} />
                                <span>Add Certificate</span>
                            </button>
                        </div>
                    </div>
                </form>

                {/* Manage Existing Certificates (Rename / Remove) */}
                <div className="border-3 border-zinc-900 bg-white shadow-[6px_6px_0px_#18181B] p-4 sm:p-6 flex flex-col gap-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-zinc-900 pb-4">
                        <h2 className="text-lg sm:text-xl font-heading font-black uppercase tracking-tight text-zinc-950">
                            Certificates ({allCertificates.length})
                        </h2>

                        <div className="relative w-full sm:w-80">
                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search certificates..."
                                className="w-full pl-10 pr-4 py-2 bg-stone-50 border-2 border-zinc-900 text-zinc-950 placeholder:text-zinc-400 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-red-600"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredCertificates.map((cert) => (
                            <div
                                key={cert.id}
                                className="border-2 border-zinc-900 bg-white shadow-[3px_3px_0px_#18181B] p-3.5 flex flex-col justify-between gap-3"
                            >
                                <div className="w-full aspect-[4/3] bg-stone-100 border border-zinc-900 overflow-hidden">
                                    <img
                                        src={cert.image}
                                        alt={cert.name}
                                        loading="lazy"
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <input
                                        type="text"
                                        value={cert.name}
                                        onChange={(e) => handleRename(cert.id, e.target.value)}
                                        aria-label={`Rename ${cert.name}`}
                                        className="w-full px-3 py-2 bg-stone-50 border-2 border-zinc-900 text-xs font-bold text-zinc-950 focus:outline-none focus:bg-white focus:border-red-600"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => handleRemove(cert)}
                                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 bg-stone-100 hover:bg-red-600 text-zinc-800 hover:text-white border-2 border-zinc-900 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                    >
                                        <Trash2 size={13} />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Admin;
