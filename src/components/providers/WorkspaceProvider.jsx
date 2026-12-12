'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshWorkspace = useCallback(async () => {
    try {
      const res = await fetch('/api/workspace', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load workspace.');
      }
      setWorkspace(data.workspace || null);
      setStats(data.stats || null);
      setError(null);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/workspace', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load workspace.');
        if (active) {
          setWorkspace(data.workspace || null);
          setStats(data.stats || null);
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signInWorkspace = useCallback(async ({ email, name }) => {
    const res = await fetch('/api/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save workspace.');
    }
    await refreshWorkspace();
    return data.workspace;
  }, [refreshWorkspace]);

  const signOutWorkspace = useCallback(async () => {
    await fetch('/api/workspace', { method: 'DELETE' });
    setWorkspace(null);
    setStats(null);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        workspace,
        stats,
        loading,
        error,
        refreshWorkspace,
        signInWorkspace,
        signOutWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider.');
  }
  return ctx;
}
