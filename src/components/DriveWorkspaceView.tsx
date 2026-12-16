import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Folder,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TOURS } from '../data/tours';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../services/googleAuth';
import {
  createDriveTextFile,
  deleteDriveFile,
  DriveAuthError,
  DriveFileItem,
  listDriveFiles,
  renameDriveFile,
} from '../services/googleDrive';

interface DriveWorkspaceViewProps {
  onBackToHome: () => void;
}

type DriveFilter = 'all' | 'folders' | 'docs' | 'sheets';

function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return 'Cloud Doc';
  const bytes = Number(bytesStr);
  if (Number.isNaN(bytes) || bytes <= 0) return 'Cloud Doc';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatMimeLabel(mimeType: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'Folder';
  if (mimeType === 'application/vnd.google-apps.document') return 'Google Doc';
  if (mimeType === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (mimeType === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('text/')) return 'Text File';
  return 'File';
}

function formatDate(iso?: string): string {
  if (!iso) return 'Recently updated';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recently updated';
  }
}

export function DriveWorkspaceView({ onBackToHome }: DriveWorkspaceViewProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<DriveFilter>('all');

  // Create itinerary file modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTourId, setSelectedTourId] = useState(TOURS[0]?.id ?? '');
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [isSavingFile, setIsSavingFile] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Explicit confirmation modals for mutating / destructive operations
  const [filePendingDelete, setFilePendingDelete] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [filePendingRename, setFilePendingRename] = useState<DriveFileItem | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);

  const fetchFiles = useCallback(async (accessToken: string, query = '') => {
    setIsLoadingFiles(true);
    setLoadError(null);
    try {
      const items = await listDriveFiles(accessToken, query);
      setFiles(items);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
      } else {
        setLoadError(
          err instanceof Error ? err.message : 'Unable to fetch files from Google Drive.'
        );
      }
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        fetchFiles(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, [fetchFiles]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await fetchFiles(result.accessToken, searchQuery);
      }
    } catch {
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setFiles([]);
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setActionNotice(null);
  };

  const openCreateWithTour = (tourId: string) => {
    const tour = TOURS.find((t) => t.id === tourId) ?? TOURS[0];
    if (tour) {
      const lines = [
        `${tour.title}`,
        `Location: ${tour.city}, ${tour.country} (${tour.region})`,
        `Duration: ${tour.durationLabel} · Rate: Rs. ${tour.pricePerPerson.toLocaleString('en-IN')} per traveler`,
        `Meeting Point: ${tour.meetingPoint}`,
        `Lead Guide: ${tour.guideName} (${tour.guideRole})`,
        '',
        'Overview:',
        tour.overview,
        '',
        'Day-by-Day Schedule:',
        ...tour.schedule.map(
          (stop) => `- ${stop.marker}: ${stop.title} (${stop.location}) — ${stop.detail}`
        ),
        '',
        'Included:',
        ...tour.included.map((item) => `- ${item}`),
      ];
      setSelectedTourId(tour.id);
      setNewFileName(`${tour.title} - Itinerary.txt`);
      setNewFileContent(lines.join('\n'));
    }
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const activeToken = token ?? (await getAccessToken());
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }
    if (!newFileName.trim()) return;

    setIsSavingFile(true);
    setActionNotice(null);
    try {
      const created = await createDriveTextFile(activeToken, newFileName, newFileContent);
      setFiles((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      setActionNotice(`Saved "${created.name}" to your Google Drive.`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
      } else {
        setActionNotice(err instanceof Error ? err.message : 'Failed to save file to Google Drive.');
      }
    } finally {
      setIsSavingFile(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!filePendingDelete) return;
    const activeToken = token ?? (await getAccessToken());
    if (!activeToken) {
      setNeedsAuth(true);
      setFilePendingDelete(null);
      return;
    }

    setIsDeleting(true);
    setActionNotice(null);
    try {
      await deleteDriveFile(activeToken, filePendingDelete.id);
      setFiles((prev) => prev.filter((item) => item.id !== filePendingDelete.id));
      setActionNotice(`Deleted "${filePendingDelete.name}" from Google Drive.`);
      setFilePendingDelete(null);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
        setFilePendingDelete(null);
      } else {
        setActionNotice(
          err instanceof Error ? err.message : 'Unable to delete file from Google Drive.'
        );
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmRename = async (e: FormEvent) => {
    e.preventDefault();
    if (!filePendingRename || !renameDraft.trim()) return;
    const activeToken = token ?? (await getAccessToken());
    if (!activeToken) {
      setNeedsAuth(true);
      setFilePendingRename(null);
      return;
    }

    setIsRenaming(true);
    setActionNotice(null);
    try {
      const updated = await renameDriveFile(activeToken, filePendingRename.id, renameDraft);
      setFiles((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setActionNotice(`Renamed file to "${updated.name}" in Google Drive.`);
      setFilePendingRename(null);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice(err.message);
        setFilePendingRename(null);
      } else {
        setActionNotice(err instanceof Error ? err.message : 'Unable to rename file in Google Drive.');
      }
    } finally {
      setIsRenaming(false);
    }
  };

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      if (typeFilter === 'folders') {
        return file.mimeType === 'application/vnd.google-apps.folder';
      }
      if (typeFilter === 'docs') {
        return (
          file.mimeType === 'application/vnd.google-apps.document' ||
          file.mimeType === 'application/pdf' ||
          file.mimeType.startsWith('text/')
        );
      }
      if (typeFilter === 'sheets') {
        return file.mimeType === 'application/vnd.google-apps.spreadsheet';
      }
      return true;
    });
  }, [files, typeFilter]);

  if (isCheckingAuth) {
    return (
      <section className="py-16 lg:py-24">
        <div className="max-w-[960px] mx-auto px-6 lg:px-10">
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-[#0F766E] animate-spin mx-auto" />
            <p className="text-[14px] text-slate-600">Checking Google Drive connection...</p>
          </div>
        </div>
      </section>
    );
  }

  if (needsAuth) {
    return (
      <section className="py-12 lg:py-20">
        <div className="max-w-[960px] mx-auto px-6 lg:px-10">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0F766E] hover:text-[#0D625B] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Tours</span>
          </button>

          <div className="bg-white border border-slate-200 rounded-2xl p-8 lg:p-12">
            <div className="max-w-xl">
              <p className="text-[13px] font-medium text-[#0F766E] mb-2">
                Google Drive Integration
              </p>
              <h1 className="font-display text-[34px] lg:text-[42px] font-medium text-slate-900 tracking-tight leading-[1.1] text-balance mb-4">
                Connect your Google Drive
              </h1>
              <p className="text-[15px] leading-[1.65] text-slate-600 mb-6">
                Sign in with Google to browse your Google Drive tour documents, save day-by-day India and Worldwide itineraries directly to Drive, and rename or organize trip files with your permission.
              </p>

              {authNotice && (
                <p
                  role="alert"
                  className="mb-5 text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-4 py-3"
                >
                  {authNotice}
                </p>
              )}

              {/* Official Google Sign-In Button Styling */}
              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="inline-flex items-center gap-3 h-11 px-5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-[14px] font-medium text-slate-800 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Top Workspace Header */}
        <div className="pb-8 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0F766E] hover:text-[#0D625B] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <p className="text-[13px] font-medium text-[#0F766E] mb-1.5">
              Connected to Google Drive · {user?.email ?? user?.displayName ?? 'Google Account'}
            </p>
            <h1 className="font-display text-[36px] lg:text-[44px] font-medium text-slate-900 tracking-tight leading-[1.1]">
              Tour Documents in Google Drive
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openCreateWithTour(selectedTourId)}
              className="h-10 px-4 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[13px] font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Save Tour Itinerary to Drive</span>
            </button>
            <button
              type="button"
              onClick={() => token && fetchFiles(token, searchQuery)}
              disabled={isLoadingFiles}
              className="h-10 px-3.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-[13px] font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-10 px-3.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-[13px] font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter Google Drive files"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit"
          >
            {(
              [
                { id: 'all', label: 'All Files' },
                { id: 'folders', label: 'Folders' },
                { id: 'docs', label: 'Docs & Text' },
                { id: 'sheets', label: 'Sheets' },
              ] as { id: DriveFilter; label: string }[]
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (token) fetchFiles(token, searchQuery);
            }}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files in Drive..."
                aria-label="Search files in Google Drive"
                className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {actionNotice && (
          <div className="mb-6 flex items-center justify-between gap-4 bg-[#0F766E]/8 border border-[#0F766E]/25 rounded-xl px-4 py-3 text-[13.5px] text-[#0F766E] font-medium">
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label="Dismiss notice"
              className="p-1 hover:bg-[#0F766E]/10 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-rose-50 border border-rose-200 rounded-xl px-5 py-4 text-[13.5px] text-rose-800"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => token && fetchFiles(token, searchQuery)}
              className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white text-[12.5px] font-semibold rounded-lg shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* File List / Loading Skeletons / Real Empty State */}
        {isLoadingFiles ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse"
              >
                <div className="h-4 w-24 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-3.5 w-1/2 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <h2 className="font-display text-[26px] font-medium text-slate-900 mb-2">
              No Google Drive files match your filter
            </h2>
            <p className="text-[14.5px] text-slate-600 max-w-md mx-auto mb-6">
              Save any India or Worldwide tour itinerary directly into your Google Drive, or clear your search filter.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openCreateWithTour(selectedTourId)}
                className="px-5 py-2.5 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[13px] font-semibold rounded-lg cursor-pointer"
              >
                Save Tour Itinerary to Drive
              </button>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTypeFilter('all');
                    if (token) fetchFiles(token, '');
                  }}
                  className="px-5 py-2.5 border border-slate-200 text-slate-700 text-[13px] font-semibold rounded-lg cursor-pointer"
                >
                  Show All Files
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFiles.map((file) => {
              const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
              const isSheet = file.mimeType === 'application/vnd.google-apps.spreadsheet';
              return (
                <article
                  key={file.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="w-9 h-9 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-center text-[#0F766E] shrink-0">
                        {isFolder ? (
                          <Folder className="w-4 h-4" />
                        ) : isSheet ? (
                          <FileSpreadsheet className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setFilePendingRename(file);
                            setRenameDraft(file.name);
                          }}
                          aria-label={`Rename ${file.name}`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilePendingDelete(file)}
                          aria-label={`Delete ${file.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h2 className="text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 mb-1.5">
                      {file.name}
                    </h2>
                    <p className="text-[12.5px] text-slate-500 tabular-nums">
                      {formatMimeLabel(file.mimeType)} · {formatFileSize(file.size)} · {formatDate(file.modifiedTime)}
                    </p>
                  </div>

                  {file.webViewLink && (
                    <a
                      href={file.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0F766E] hover:text-[#0D625B]"
                    >
                      <span>Open in Google Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Save Tour Itinerary Modal */}
      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-drive-file-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsCreateOpen(false)}
        >
          <div
            className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="create-drive-file-title" className="font-display text-[26px] font-medium text-slate-900">
                Save Tour Itinerary to Google Drive
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full border border-slate-200 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label htmlFor="drive-tour-select" className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                  Pre-fill from Tour Package
                </label>
                <select
                  id="drive-tour-select"
                  value={selectedTourId}
                  onChange={(e) => openCreateWithTour(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                >
                  {TOURS.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {tour.region}: {tour.title} ({tour.durationLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="drive-file-name" className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                  File Name
                </label>
                <input
                  id="drive-file-name"
                  type="text"
                  required
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label htmlFor="drive-file-content" className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                  Itinerary Notes
                </label>
                <textarea
                  id="drive-file-content"
                  rows={7}
                  required
                  value={newFileContent}
                  onChange={(e) => setNewFileContent(e.target.value)}
                  className="w-full p-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="h-10 px-4 border border-slate-200 text-slate-700 text-[13px] font-medium rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingFile}
                  className="h-10 px-5 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[13px] font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {isSavingFile ? 'Saving to Drive...' : 'Save to Google Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Confirmation Modal */}
      {filePendingRename && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rename-drive-file-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFilePendingRename(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="rename-drive-file-title" className="font-display text-[24px] font-medium text-slate-900">
              Rename file in Google Drive?
            </h2>
            <p className="text-[13.5px] text-slate-600">
              Confirm renaming <span className="font-semibold text-slate-900">{filePendingRename.name}</span> in your Google Drive.
            </p>
            <form onSubmit={handleConfirmRename} className="space-y-4">
              <input
                type="text"
                required
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                aria-label="New file name"
                className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
              />
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFilePendingRename(null)}
                  className="h-10 px-4 border border-slate-200 text-slate-700 text-[13px] font-medium rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRenaming}
                  className="h-10 px-5 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[13px] font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {isRenaming ? 'Updating...' : 'Confirm Rename'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {filePendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-drive-file-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFilePendingDelete(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-drive-file-title" className="font-display text-[24px] font-medium text-slate-900">
              Delete file from Google Drive?
            </h2>
            <p className="text-[14px] leading-[1.6] text-slate-600">
              Are you sure you want to permanently delete <span className="font-semibold text-slate-900">{filePendingDelete.name}</span> from Google Drive? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFilePendingDelete(null)}
                className="h-10 px-4 border border-slate-200 text-slate-700 text-[13px] font-medium rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-semibold rounded-lg cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
