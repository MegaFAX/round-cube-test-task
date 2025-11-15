import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import type { Round } from '../types/api';
import { Layout } from '../components/Layout';
import gooseSvg from '../assets/goose.svg';
import './RoundResults.css';

export function RoundResults() {
  const { id } = useParams<{ id: string }>();
  const [round, setRound] = useState<Round | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRound = async () => {
      if (!id) return;

      try {
        const data = await apiClient.getRound(id);
        setRound(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки раунда');
      } finally {
        setLoading(false);
      }
    };

    loadRound();
  }, [id]);

  if (loading) {
    return (
      <Layout pageTitle="Раунд завершен">
        <div className="loading">Загрузка...</div>
      </Layout>
    );
  }

  if (error || !round) {
    return (
      <Layout pageTitle="Раунд завершен">
        <div className="error-container">
          <div className="error">{error || 'Ошибка загрузки раунда'}</div>
          <Link to="/" className="back-link">
            Вернуться к списку раундов
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout pageTitle="Раунд завершен">
      <div className="round-results-container">
        <div className="results-area">
          <img src={gooseSvg} alt="Goose" className="goose-image" />
          <h1>Раунд завершен</h1>

          <div className="statistics">
            <div className="stat-row">
              <span>Всего</span>
              <span className="stat-value">{round.totalScore}</span>
            </div>

            {round.winner && (
              <div className="stat-row winner">
                <span>Победитель - {round.winner.username}</span>
                <span className="stat-value">{round.winner.score}</span>
              </div>
            )}

            <div className="stat-row">
              <span>Мои очки</span>
              <span className="stat-value">{round.myScore}</span>
            </div>
          </div>

          <Link to="/" className="back-link">
            Вернуться к списку раундов
          </Link>
        </div>
      </div>
    </Layout>
  );
}

