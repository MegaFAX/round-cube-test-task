import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import type { Round } from '../types/api';
import { Layout } from '../components/Layout';
import './RoundsList.css';

export function RoundsList() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const hasLoadedRef = useRef(false);

  const loadRounds = async () => {
    try {
      const data = await apiClient.getRounds();
      setRounds(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки раундов');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadRounds();
  }, []);

  const handleCreateRound = async () => {
    setCreating(true);
    try {
      await apiClient.createRound();
      await loadRounds();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания раунда');
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'cooldown':
        return 'Cooldown';
      case 'active':
        return 'Активен';
      case 'finished':
        return 'Завершен';
      default:
        return status;
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <Layout pageTitle="Раунды">
      <div className="rounds-list-content">
        {isAdmin && (
          <div className="actions">
            <button
              onClick={handleCreateRound}
              disabled={creating}
              className="create-button"
            >
              {creating ? 'Создание...' : 'Создать раунд'}
            </button>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        <div className="rounds-grid">
          {rounds.map((round) => (
            <Link key={round.id} to={`/rounds/${round.id}`} className="round-card">
              <div className="round-id">Round ID: {round.id}</div>
              <div className="round-dates">
                <div>Start: {formatDate(round.startDate)}</div>
                <div>End: {formatDate(round.endDate)}</div>
              </div>
              <div className="round-status">Статус: {getStatusText(round.status)}</div>
            </Link>
          ))}
        </div>

        {rounds.length === 0 && (
          <div className="empty-state">Нет раундов. Создайте первый раунд!</div>
        )}
      </div>
    </Layout>
  );
}

