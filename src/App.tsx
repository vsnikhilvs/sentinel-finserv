import { useState } from 'react';
import { AssessmentForm } from './components/AssessmentForm';
import { AuditLogView } from './components/AuditLogView';
import { Dashboard } from './components/Dashboard';
import { Layout, type AppView } from './components/Layout';
import { RecordDetail } from './components/RecordDetail';
import { RepositoryProvider } from './context/RepositoryContext';

export default function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const handleNavigate = (v: AppView) => {
    setView(v);
    setDetailId(null);
    if (v !== 'new') setEditId(null);
  };

  return (
    <RepositoryProvider>
      <Layout currentView={view} onNavigate={handleNavigate}>
        {detailId ? (
          <RecordDetail
            id={detailId}
            onBack={() => setDetailId(null)}
            onEdit={(id) => {
              setEditId(id);
              setDetailId(null);
              setView('new');
            }}
          />
        ) : editId || view === 'new' ? (
          <AssessmentForm
            assessmentId={editId ?? undefined}
            onDraftSaved={(id) => setEditId(id)}
            onSaved={() => {
              setEditId(null);
              setDetailId(null);
              setView('dashboard');
            }}
            onCancel={() => {
              setEditId(null);
              setView('dashboard');
            }}
          />
        ) : view === 'audit' ? (
          <AuditLogView />
        ) : (
          <Dashboard
            onNew={() => {
              setEditId(null);
              setView('new');
            }}
            onOpen={(id) => setDetailId(id)}
            onEdit={(id) => {
              setEditId(id);
              setView('new');
            }}
          />
        )}
      </Layout>
    </RepositoryProvider>
  );
}
